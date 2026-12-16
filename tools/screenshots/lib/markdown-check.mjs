#!/usr/bin/env node
/**
 * Validates Orbeon Forms documentation Markdown files:
 *  1. Every entry in SUMMARY.md points to an existing Markdown file.
 *  2. Every relative local image reference exists on disk.
 *  3. Every 2x WebP/PNG partial screenshot (< 1520px wide) embedded via <figure> or Markdown
 *     can be audited against AGENTS.md sizing rules (flags mismatches on --strict-widths or
 *     on files passed via --files / git-changed files).
 *  4. Every relative internal .md link resolves to an existing file (excluding external URLs).
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DOC_ROOT = path.resolve(__dirname, '../../..');

function walkMd(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === 'tools' || entry.name === '_book') {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkMd(full, out);
    } else if (entry.name.endsWith('.md')) {
      out.push(full);
    }
  }
  return out;
}

function getImageSize(absPath) {
  const buf = fs.readFileSync(absPath);
  const ext = path.extname(absPath).toLowerCase();
  if (ext === '.png' && buf.length >= 24 && buf.toString('ascii', 1, 4) === 'PNG') {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  if (ext === '.webp' && buf.length >= 30 && buf.toString('ascii', 0, 4) === 'RIFF') {
    const chunk = buf.toString('ascii', 12, 16);
    if (chunk === 'VP8X' && buf.length >= 30) {
      const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
      const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
      return { width: w, height: h };
    }
    if (chunk === 'VP8 ' && buf.length >= 30) {
      const w = buf.readUInt16LE(26) & 0x3fff;
      const h = buf.readUInt16LE(28) & 0x3fff;
      return { width: w, height: h };
    }
    if (chunk === 'VP8L' && buf.length >= 25) {
      const bits = buf.readUInt32LE(21);
      const w = (bits & 0x3fff) + 1;
      const h = ((bits >> 14) & 0x3fff) + 1;
      return { width: w, height: h };
    }
  }
  return null;
}

function resolveDocTarget(mdFile, rawTarget) {
  let clean = rawTarget.trim();
  if (clean.startsWith('<') && clean.endsWith('>')) {
    clean = clean.slice(1, -1).trim();
  }
  clean = clean.split('#')[0].split('?')[0].trim();
  if (!clean || /^https?:\/\//i.test(clean) || clean.startsWith('mailto:') || clean.startsWith('data:')) {
    return null;
  }
  if (clean.startsWith('/')) {
    return path.join(DOC_ROOT, clean.slice(1));
  }
  return path.resolve(path.dirname(mdFile), clean);
}

function getChangedMdFiles() {
  try {
    const out = execFileSync('git', ['-C', DOC_ROOT, 'status', '--porcelain'], { encoding: 'utf8' });
    const files = new Set();
    for (const line of out.split('\n')) {
      if (!line.trim()) continue;
      const rel = line.slice(3).trim().replace(/^"|"$/g, '');
      if (rel.endsWith('.md') && !rel.startsWith('tools/')) {
        const abs = path.join(DOC_ROOT, rel);
        if (fs.existsSync(abs)) files.add(abs);
      }
    }
    return files;
  } catch {
    return new Set();
  }
}

function main() {
  const args = new Set(process.argv.slice(2));
  const checkAllWidths = args.has('--all-widths');
  const fixWidths = args.has('--fix-widths');
  const changedFiles = getChangedMdFiles();

  const errors = [];
  const warnings = [];
  let fixedCount = 0;

  // 1. Validate SUMMARY.md
  const summaryPath = path.join(DOC_ROOT, 'SUMMARY.md');
  const summaryText = fs.readFileSync(summaryPath, 'utf8');
  const summaryLinkRe = /\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let m;
  let summaryCount = 0;
  while ((m = summaryLinkRe.exec(summaryText)) !== null) {
    const target = resolveDocTarget(summaryPath, m[1]);
    if (!target) continue;
    summaryCount++;
    if (!fs.existsSync(target)) {
      errors.push(`SUMMARY.md: missing target ${m[1]}`);
    }
  }

  // 2. Scan Markdown files (all files for SUMMARY/changed-file links & images)
  const allMd = walkMd(DOC_ROOT);
  const mdFilesToAudit = args.has('--all') ? allMd : [...changedFiles];

  for (const mdFile of mdFilesToAudit) {
    const relMd = path.relative(DOC_ROOT, mdFile);
    let content = fs.readFileSync(mdFile, 'utf8');
    let modified = false;

    if (fixWidths && changedFiles.has(mdFile)) {
      // Fix <figure><img src="..." alt="..." width="..."></figure> widths on 2x images
      content = content.replace(
        /<figure><img src="([^"]+)" alt="([^"]*)" width="(\d+)"><\/figure>/g,
        (full, src, alt, declaredStr) => {
          const target = resolveDocTarget(mdFile, src);
          if (!target || !fs.existsSync(target)) return full;
          const sz = getImageSize(target);
          if (!sz) return full;
          if (sz.width >= 1520) {
            modified = true;
            fixedCount++;
            return `![${alt}](${src})`;
          }
          const expected = Math.round(sz.width / 2);
          if (Number(declaredStr) !== expected) {
            modified = true;
            fixedCount++;
            return `<figure><img src="${src}" alt="${alt}" width="${expected}"></figure>`;
          }
          return full;
        },
      );
      if (modified) {
        fs.writeFileSync(mdFile, content, 'utf8');
      }
    }

    // Strip fenced code blocks before checking links/images
    const stripped = content.replace(/```[\s\S]*?```/g, '');

    // Check Markdown images: ![alt](src)
    const mdImgRe = /!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
    while ((m = mdImgRe.exec(stripped)) !== null) {
      const target = resolveDocTarget(mdFile, m[1]);
      if (!target) continue;
      if (!fs.existsSync(target)) {
        errors.push(`${relMd}: missing image ${m[1]}`);
      } else if (checkAllWidths || changedFiles.has(mdFile)) {
        const sz = getImageSize(target);
        if (sz && sz.width < 1520 && path.extname(target).toLowerCase() === '.webp') {
          // Flag 2x partial WebP images not wrapped in <figure><img ... width="...">
          // (Skip known 1x release-notes hero banners or exact 1440px legacy 1x shots)
          if (sz.width !== 1440) {
            warnings.push(
              `${relMd}: WebP image ${m[1]} is ${sz.width}x${sz.height} (<1520px); if 2x Retina, use <figure><img src="${m[1]}" alt="..." width="${Math.round(sz.width / 2)}"></figure>`
            );
          }
        }
      }
    }

    // Check HTML <img src="..." ...>
    const htmlImgRe = /<img\b[^>]*\bsrc="([^"]+)"[^>]*>/g;
    while ((m = htmlImgRe.exec(stripped)) !== null) {
      const tag = m[0];
      const src = m[1];
      const target = resolveDocTarget(mdFile, src);
      if (!target) continue;
      if (!fs.existsSync(target)) {
        errors.push(`${relMd}: missing <img> ${src}`);
      } else {
        const sz = getImageSize(target);
        const wm = /\bwidth="(\d+)"/.exec(tag);
        if (sz && wm) {
          const declared = Number(wm[1]);
          const expected2x = Math.round(sz.width / 2);
          if (Math.abs(declared - expected2x) > 2 && declared !== sz.width) {
            warnings.push(
              `${relMd}: <img> ${src} declares width="${declared}" but pixel width is ${sz.width} (expected ${expected2x} at 2x)`
            );
          }
        }
      }
    }

    // Check internal Markdown links: [text](target.md#anchor)
    const linkRe = /(?<!!)\[[^\]]+\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
    while ((m = linkRe.exec(stripped)) !== null) {
      const raw = m[1];
      if (raw.startsWith('#')) continue;
      const target = resolveDocTarget(mdFile, raw);
      if (!target) continue;
      const exists = fs.existsSync(target) || (fs.existsSync(path.join(target, 'README.md')));
      if (!exists) {
        errors.push(`${relMd}: broken link ${raw}`);
      }
    }
  }

  console.log(`Checked SUMMARY.md (${summaryCount} entries) and ${mdFilesToAudit.length} Markdown files.`);
  if (warnings.length > 0) {
    console.log(`\nWarnings (${warnings.length}):`);
    for (const w of warnings) console.log(`  WARN: ${w}`);
  }
  if (errors.length > 0) {
    console.error(`\nErrors (${errors.length}):`);
    for (const e of errors) console.error(`  ERR:  ${e}`);
    process.exit(1);
  }
  console.log('All checked links and images are valid.');
}

main();
