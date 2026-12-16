#!/usr/bin/env node
/**
 * Reproducible screenshot runner for Orbeon Forms documentation.
 *
 * Usage:
 *   node run.mjs --list
 *   node run.mjs --base-url=http://localhost:9090/orbeon-forms-pe
 *   node run.mjs --base-url=... --group=controls-new
 *   node run.mjs --base-url=... --only=theme-2026-light,fb-process-editor
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { detectChromiumExecutable } from './lib/capture.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RECIPES_DIR = path.join(__dirname, 'recipes');

function parseArgs(argv) {
  const opts = {
    baseUrl: process.env.ORBEON_BASE_URL || 'http://localhost:8080/orbeon',
    groups: null,
    only: null,
    list: false,
    dryRun: false,
    headed: false,
    keepPng: false,
    scale: 2,
    username: process.env.ORBEON_USERNAME || null,
    password: process.env.ORBEON_PASSWORD || null,
  };

  for (const arg of argv) {
    if (arg === '--list') opts.list = true;
    else if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--headed') opts.headed = true;
    else if (arg === '--keep-png') opts.keepPng = true;
    else if (arg.startsWith('--base-url=')) opts.baseUrl = arg.slice('--base-url='.length);
    else if (arg.startsWith('--group=')) opts.groups = new Set(arg.slice('--group='.length).split(',').map((s) => s.trim()).filter(Boolean));
    else if (arg.startsWith('--only=')) opts.only = arg.slice('--only='.length).split(',').map((s) => s.trim()).filter(Boolean);
    else if (arg.startsWith('--scale=')) opts.scale = Number(arg.slice('--scale='.length)) || 2;
    else if (arg.startsWith('--username=')) opts.username = arg.slice('--username='.length);
    else if (arg.startsWith('--password=')) opts.password = arg.slice('--password='.length);
    else if (arg === '--help' || arg === '-h') {
      printHelp();
      process.exit(0);
    } else {
      console.error(`Unknown argument: ${arg}`);
      printHelp();
      process.exit(1);
    }
  }
  return opts;
}

function printHelp() {
  console.log(`Orbeon Forms Documentation Screenshot Runner

Options:
  --base-url=<url>     Orbeon Forms base URL (default: $ORBEON_BASE_URL or http://localhost:8080/orbeon)
  --group=<g1,g2>      Run only shots in the listed recipe groups
  --only=<id1,id2>     Run only shots matching exact IDs or '*' glob patterns
  --list               List all registered shots without launching a browser
  --dry-run            Show which shots would run and exit
  --headed             Run Chromium with a visible window for debugging
  --scale=<1|2>        Device scale factor (default: 2 for Retina)
  --keep-png           Keep intermediate raw PNG captures in .tmp/
  --username=<u>       Optional HTTP Basic Auth username
  --password=<p>       Optional HTTP Basic Auth password
`);
}

function matchPattern(id, pattern) {
  if (!pattern.includes('*')) return id === pattern;
  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
  return new RegExp(`^${escaped}$`).test(id);
}

async function loadAllShots() {
  if (!fs.existsSync(RECIPES_DIR)) return [];
  const files = fs.readdirSync(RECIPES_DIR)
    .filter((f) => f.endsWith('.mjs'))
    .sort();

  const shots = [];
  for (const file of files) {
    const mod = await import(pathToFileURL(path.join(RECIPES_DIR, file)).href);
    const list = mod.shots || mod.default || [];
    for (const s of list) {
      shots.push({ ...s, _file: file });
    }
  }
  return shots;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const allShots = await loadAllShots();

  const selected = allShots.filter((shot) => {
    if (opts.groups && !opts.groups.has(shot.group)) return false;
    if (opts.only && !opts.only.some((pat) => matchPattern(shot.id, pat))) return false;
    return true;
  });

  if (opts.list || opts.dryRun) {
    console.log(`${selected.length} shot(s) selected (of ${allShots.length} total):\n`);
    for (const s of selected) {
      console.log(`  ${s.id.padEnd(36)} [${(s.group || '-').padEnd(16)}] -> ${s.output}`);
    }
    return;
  }

  if (selected.length === 0) {
    console.error('No shots matched the provided filters.');
    process.exit(1);
  }

  // Lazy-import Playwright so --list/--dry-run work even before npm install
  const { chromium } = await import('playwright');
  const executablePath = detectChromiumExecutable();
  const launchOpts = { headless: !opts.headed };
  if (executablePath) {
    launchOpts.executablePath = executablePath;
  }

  console.log(`Running ${selected.length} screenshot(s) against ${opts.baseUrl} (scale=${opts.scale}x)...`);
  const browser = await chromium.launch(launchOpts);

  const results = [];
  const failures = [];
  const sharedSessions = new Map(); // sessionKey -> { context, page }

  try {
    for (const shot of selected) {
      const scale = shot.scale ?? opts.scale;
      const viewport = shot.viewport || { width: 1440, height: 900 };
      const sessionKey = shot.sessionKey ? `${shot.sessionKey}:${scale}:${viewport.width}x${viewport.height}` : null;

      let context;
      let page;
      let isShared = false;

      if (sessionKey && sharedSessions.has(sessionKey)) {
        ({ context, page } = sharedSessions.get(sessionKey));
        isShared = true;
      } else {
        const contextOpts = {
          viewport,
          deviceScaleFactor: scale,
          locale: shot.locale || 'en-US',
        };
        if (opts.username && opts.password) {
          contextOpts.httpCredentials = { username: opts.username, password: opts.password };
        }
        context = await browser.newContext(contextOpts);
        page = await context.newPage();
        if (sessionKey) {
          sharedSessions.set(sessionKey, { context, page });
          isShared = true;
        }
      }

      const started = Date.now();
      try {
        const res = await shot.run({
          page,
          context,
          baseUrl: opts.baseUrl,
          output: shot.output,
          scale,
          keepPng: opts.keepPng,
        });
        const elapsed = ((Date.now() - started) / 1000).toFixed(1);
        const dim = res ? `${res.width}x${res.height}` : 'ok';
        console.log(`  ✓ ${shot.id.padEnd(36)} ${dim.padEnd(11)} (${elapsed}s)  ${shot.output}`);
        results.push({ id: shot.id, ...res });
      } catch (err) {
        const elapsed = ((Date.now() - started) / 1000).toFixed(1);
        console.error(`  ✗ ${shot.id.padEnd(36)} FAILED (${elapsed}s): ${err.message}`);
        failures.push({ id: shot.id, error: err });
      } finally {
        if (!isShared) {
          await context.close();
        }
      }
    }
  } finally {
    for (const { context } of sharedSessions.values()) {
      await context.close();
    }
    await browser.close();
  }

  console.log(`\nCompleted: ${results.length} succeeded, ${failures.length} failed.`);
  if (results.length > 0) {
    console.log('\nRecommended Markdown snippets:');
    for (const r of results) {
      if (r.recommendedMarkdown) {
        console.log(`  ${r.id}: ${r.recommendedMarkdown}`);
      }
    }
  }
  if (failures.length > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
