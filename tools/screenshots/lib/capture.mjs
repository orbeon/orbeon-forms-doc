import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DOC_ROOT = path.resolve(__dirname, '../../..');
export const TOOLS_ROOT = path.resolve(__dirname, '..');
export const TMP_DIR = path.join(TOOLS_ROOT, '.tmp');
const POSTPROCESS_PY = path.join(__dirname, 'postprocess.py');

/**
 * Find an already-installed Chromium executable in Playwright's local cache
 * if Playwright's default bundled revision isn't installed yet.
 */
export function detectChromiumExecutable() {
  if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH) {
    return process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  }
  const cacheDir = path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright');
  if (fs.existsSync(cacheDir)) {
    const entries = fs.readdirSync(cacheDir)
      .filter((d) => d.startsWith('chromium-'))
      .sort()
      .reverse();
    for (const dir of entries) {
      const candidates = [
        path.join(cacheDir, dir, 'chrome-mac-arm64', 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing'),
        path.join(cacheDir, dir, 'chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'),
        path.join(cacheDir, dir, 'chrome-linux', 'chrome'),
      ];
      for (const c of candidates) {
        if (fs.existsSync(c)) return c;
      }
    }
  }
  return undefined;
}

/**
 * Append explicit fr-color-scheme=light|dark query parameter per AGENTS.md.
 */
export function withColorScheme(url, scheme = 'light') {
  const u = new URL(url);
  if (scheme) {
    u.searchParams.set('fr-color-scheme', scheme);
  }
  return u.toString();
}

/**
 * Build an Orbeon URL from baseUrl + path + optional query params.
 */
export function orbeonUrl(baseUrl, relPath, { scheme = 'light', params = {} } = {}) {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const cleanRel = relPath.startsWith('/') ? relPath : `/${relPath}`;
  const u = new URL(`${cleanBase}${cleanRel}`);
  if (scheme) {
    u.searchParams.set('fr-color-scheme', scheme);
  }
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null) u.searchParams.set(k, String(v));
  }
  return u.toString();
}

/**
 * Wait until Orbeon Forms page is fully initialized and idle.
 */
export async function waitForOrbeonReady(page, { extraWaitMs = 350, timeout = 30000 } = {}) {
  await page.waitForLoadState('domcontentloaded', { timeout });
  await page.waitForSelector('.orbeon', { timeout }).catch(() => {});
  await page.waitForLoadState('networkidle', { timeout }).catch(() => {});
  // Wait for fonts and any active XForms Ajax loading indicators to clear
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  });
  await page.waitForFunction(() => {
    const nprogress = document.querySelector('#nprogress');
    const modal = document.querySelector('.fr-ajax-loading-modal.in, .xforms-loading-loading:not([style*="display: none"])');
    return !nprogress && !modal;
  }, { timeout: 10000 }).catch(() => {});
  if (extraWaitMs > 0) {
    await page.waitForTimeout(extraWaitMs);
  }
}

/**
 * Wait briefly for an XForms Ajax roundtrip to complete after a user interaction.
 */
export async function waitForAjax(page, settleMs = 450) {
  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(settleMs);
}

/**
 * Click a section/subsection in a Form Runner Wizard TOC if not already active.
 */
export async function selectWizardSection(page, sectionTitle) {
  if (!sectionTitle) return;
  const trigger = page
    .locator('.fr-wizard-toc button, .fr-wizard-toc a, .fr-toc button, .fr-toc a')
    .filter({ hasText: sectionTitle })
    .first();
  if (await trigger.count()) {
    await trigger.scrollIntoViewIfNeeded();
    await trigger.click();
    await waitForAjax(page, 450);
  }
}

/**
 * Navigate to an Orbeon Forms page with explicit color scheme and readiness wait.
 */
export async function gotoOrbeon(page, baseUrl, relPath, { scheme = 'light', params = {}, viewport = null, extraWaitMs = 400 } = {}) {
  if (viewport) {
    await page.setViewportSize(viewport);
  }
  const url = orbeonUrl(baseUrl, relPath, { scheme, params });
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await waitForOrbeonReady(page, { extraWaitMs });
  return url;
}

/**
 * Run Python Pillow + cwebp post-processing on a raw PNG capture.
 */
function runPostprocess({ inputPng, outRelPath, mode = 'standard', scale = 2, quality = 90, lossless = false, keepPng = false }) {
  const absOut = path.resolve(DOC_ROOT, outRelPath);
  const args = [
    POSTPROCESS_PY,
    '--input', inputPng,
    '--output', absOut,
    '--mode', mode,
    '--scale', String(scale),
    '--quality', String(quality),
  ];
  if (lossless) args.push('--lossless');

  const raw = execFileSync('python3', args, { encoding: 'utf8' });
  const info = JSON.parse(raw.trim());
  if (!keepPng && fs.existsSync(inputPng)) {
    fs.unlinkSync(inputPng);
  }
  return {
    outRelPath,
    absOut,
    width: info.width,
    height: info.height,
    scale,
    recommendedMarkdown: recommendMarkdown(outRelPath, info.width, scale),
  };
}

/**
 * Recommend Markdown embed per ../orbeon-forms-doc/AGENTS.md:
 * - 2x screenshots narrower than 1520px use <figure><img ... width="round(px/2)"></figure>
 * - full-width (>= 1520px at 2x) or 1x images use ![alt](path)
 */
export function recommendMarkdown(relPath, pixelWidth, scale = 2, alt = '') {
  if (scale === 2 && pixelWidth < 1520) {
    const cssWidth = Math.round(pixelWidth / 2);
    return `<figure><img src="${relPath}" alt="${alt}" width="${cssWidth}"></figure>`;
  }
  return `![${alt}](${relPath})`;
}

function makeTmpPng(outRelPath) {
  fs.mkdirSync(TMP_DIR, { recursive: true });
  const safe = outRelPath.replace(/[^a-zA-Z0-9._-]+/g, '_');
  return path.join(TMP_DIR, `${safe}.png`);
}

/**
 * Capture a viewport or full-page screenshot.
 * For fullPage=true, resizes viewport height to document.documentElement.scrollHeight
 * instead of Playwright's fullPage stitching so sticky bottom bars (.fr-buttons)
 * stay at the bottom of the page (per AGENTS.md).
 */
export async function capturePage(page, outRelPath, {
  width = 1440,
  height = 900,
  fullPage = false,
  maxFullHeight = 4000,
  scale = 2,
  quality = 90,
  lossless = false,
  keepPng = false,
  beforeShot = null,
} = {}) {
  await page.setViewportSize({ width, height });
  await page.waitForTimeout(200);

  if (beforeShot) {
    await beforeShot(page);
    await page.waitForTimeout(150);
  }

  if (fullPage) {
    const scrollHeight = await page.evaluate(() => Math.max(
      document.documentElement.scrollHeight,
      document.body ? document.body.scrollHeight : 0,
    ));
    const targetHeight = Math.min(Math.max(height, scrollHeight), maxFullHeight);
    await page.setViewportSize({ width, height: targetHeight });
    await page.waitForTimeout(250);
  }

  const tmpPng = makeTmpPng(outRelPath);
  await page.screenshot({ path: tmpPng, fullPage: false, animations: 'disabled' });
  return runPostprocess({ inputPng: tmpPng, outRelPath, mode: 'standard', scale, quality, lossless, keepPng });
}

/**
 * Capture a focused element or selector with optional padding.
 */
export async function captureElement(page, target, outRelPath, {
  padding = 12,
  paddingTop = null,
  paddingRight = null,
  paddingBottom = null,
  paddingLeft = null,
  minWidth = null,
  maxHeight = null,
  scale = 2,
  quality = 92,
  lossless = false,
  keepPng = false,
} = {}) {
  const locator = typeof target === 'string' ? page.locator(target).first() : target;
  await locator.scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);

  const box = await locator.boundingBox();
  if (!box) {
    throw new Error(`captureElement: target has no bounding box for ${outRelPath}`);
  }

  const vp = page.viewportSize() || { width: 1440, height: 900 };
  const pTop = paddingTop ?? padding;
  const pRight = paddingRight ?? padding;
  const pBottom = paddingBottom ?? padding;
  const pLeft = paddingLeft ?? padding;

  // If element is taller than viewport, expand viewport height so clip never fails
  const neededBottom = box.y + box.height + pBottom + 20;
  if (neededBottom > vp.height) {
    await page.setViewportSize({ width: vp.width, height: Math.ceil(neededBottom) });
    await page.waitForTimeout(150);
  }

  const box2 = (await locator.boundingBox()) || box;
  const vp2 = page.viewportSize() || vp;

  const x = Math.max(0, Math.floor(box2.x - pLeft));
  const y = Math.max(0, Math.floor(box2.y - pTop));
  let clipW = Math.ceil(box2.width + pLeft + pRight);
  if (minWidth && clipW < minWidth) clipW = minWidth;
  clipW = Math.min(clipW, vp2.width - x);
  let clipH = Math.ceil(box2.height + pTop + pBottom);
  if (maxHeight && clipH > maxHeight) clipH = maxHeight;
  clipH = Math.min(clipH, vp2.height - y);

  const tmpPng = makeTmpPng(outRelPath);
  await page.screenshot({
    path: tmpPng,
    clip: { x, y, width: clipW, height: clipH },
    animations: 'disabled',
  });
  return runPostprocess({ inputPng: tmpPng, outRelPath, mode: 'standard', scale, quality, lossless, keepPng });
}

/**
 * Capture a bounding box union of multiple elements/selectors (e.g., two adjacent controls or a section).
 */
export async function captureUnion(page, targets, outRelPath, {
  padding = 14,
  paddingTop = null,
  paddingRight = null,
  paddingBottom = null,
  paddingLeft = null,
  scale = 2,
  quality = 92,
  lossless = false,
  keepPng = false,
} = {}) {
  const pTop = paddingTop ?? padding;
  const pRight = paddingRight ?? padding;
  const pBottom = paddingBottom ?? padding;
  const pLeft = paddingLeft ?? padding;

  // Expand viewport height to fit full document height (up to 4000px) so all targets
  // can be measured in a single pass with zero mid-loop scrolling.
  const vp = page.viewportSize() || { width: 1440, height: 900 };
  const docHeight = await page.evaluate(() => Math.max(
    document.documentElement.scrollHeight,
    document.body ? document.body.scrollHeight : 0,
  ));
  if (docHeight > vp.height) {
    await page.setViewportSize({ width: vp.width, height: Math.min(Math.max(vp.height, docHeight + 40), 4000) });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
  }

  const boxes = [];
  for (const t of targets) {
    const loc = typeof t === 'string' ? page.locator(t).first() : t;
    const b = await loc.boundingBox();
    if (b) boxes.push(b);
  }
  if (boxes.length === 0) {
    throw new Error(`captureUnion: no visible boxes for ${outRelPath}`);
  }
  const minX = Math.min(...boxes.map((b) => b.x));
  const minY = Math.min(...boxes.map((b) => b.y));
  const maxX = Math.max(...boxes.map((b) => b.x + b.width));
  const maxY = Math.max(...boxes.map((b) => b.y + b.height));

  const vp2 = page.viewportSize() || vp;
  if (maxY + pBottom + 20 > vp2.height) {
    await page.setViewportSize({ width: vp2.width, height: Math.ceil(maxY + pBottom + 20) });
    await page.waitForTimeout(150);
  }
  const vp3 = page.viewportSize() || vp2;
  const x = Math.max(0, Math.floor(minX - pLeft));
  const y = Math.max(0, Math.floor(minY - pTop));
  const width = Math.min(Math.ceil(maxX - minX + pLeft + pRight), vp3.width - x);
  const height = Math.min(Math.ceil(maxY - minY + pTop + pBottom), vp3.height - y);

  const tmpPng = makeTmpPng(outRelPath);
  await page.screenshot({ path: tmpPng, clip: { x, y, width, height }, animations: 'disabled' });
  return runPostprocess({ inputPng: tmpPng, outRelPath, mode: 'standard', scale, quality, lossless, keepPng });
}

/**
 * Capture an open <dialog> following AGENTS.md exact dialog rules:
 *  1. Set dialog::backdrop background to pure green (#00ff00)
 *  2. Capture dialog element + 2px backdrop margin
 *  3. Replace green (including anti-aliased corner blends) with transparency
 *  4. Add subtle drop shadow with expanded transparent margin so shadow tapers to alpha=0
 */
export async function captureDialog(page, dialogTarget, outRelPath, {
  margin = 2,
  scale = 2,
  quality = 92,
  lossless = false,
  keepPng = false,
} = {}) {
  const locator = typeof dialogTarget === 'string' ? page.locator(dialogTarget).first() : dialogTarget;
  await locator.waitFor({ state: 'visible', timeout: 15000 });
  await page.waitForTimeout(250);

  const styleId = '__orbeon_doc_shot_green_backdrop__';
  await page.evaluate((id) => {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('style');
      el.id = id;
      document.head.appendChild(el);
    }
    el.textContent = `
      dialog::backdrop, .modal-backdrop {
        background: #00ff00 !important;
        background-color: #00ff00 !important;
        opacity: 1 !important;
        backdrop-filter: none !important;
      }
      dialog[open] {
        box-shadow: none !important;
      }
    `;
  }, styleId);

  await page.waitForTimeout(100);

  try {
    const box = await locator.boundingBox();
    if (!box) {
      throw new Error(`captureDialog: dialog has no bounding box for ${outRelPath}`);
    }
    const vp = page.viewportSize() || { width: 1440, height: 900 };
    const x = Math.max(0, Math.floor(box.x - margin));
    const y = Math.max(0, Math.floor(box.y - margin));
    const width = Math.min(Math.ceil(box.width + margin * 2), vp.width - x);
    const height = Math.min(Math.ceil(box.height + margin * 2), vp.height - y);

    const tmpPng = makeTmpPng(outRelPath);
    await page.screenshot({
      path: tmpPng,
      clip: { x, y, width, height },
      animations: 'disabled',
    });
    return runPostprocess({ inputPng: tmpPng, outRelPath, mode: 'dialog', scale, quality, lossless, keepPng });
  } finally {
    await page.evaluate((id) => {
      const el = document.getElementById(id);
      if (el) el.remove();
    }, styleId);
  }
}
