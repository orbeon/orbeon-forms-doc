import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { gotoOrbeon, captureElement, captureUnion, selectWizardSection, waitForAjax, TMP_DIR, DOC_ROOT } from '../lib/capture.mjs';

const CONTROLS_PATH = '/fr/orbeon-features/controls/new';
const SPEC_DATA_PATH = '/fr/orbeon-features/specialized-inputs/edit/d46a01c5e1ec4b219f01e1a2b3c4d601';

async function ensureOnPath(page, baseUrl, relPath, scheme = 'light') {
  const cur = page.url();
  if (!cur.includes(relPath) || !cur.includes(`fr-color-scheme=${scheme}`)) {
    await gotoOrbeon(page, baseUrl, relPath, { scheme, extraWaitMs: 600 });
  }
}

function ctrlShot(id, selector, output, {
  path = CONTROLS_PATH,
  section = null,
  sessionKey = 'controls-light',
  padding = 16,
  before = null,
} = {}) {
  return {
    id,
    group: 'controls-new',
    sessionKey,
    output,
    async run({ page, baseUrl, output: out, scale, keepPng }) {
      await ensureOnPath(page, baseUrl, path, 'light');
      await selectWizardSection(page, section);
      const loc = page.locator(selector).first();
      await loc.waitFor({ state: 'visible', timeout: 10000 });
      await loc.scrollIntoViewIfNeeded();
      if (before) {
        await before(page, loc);
      }
      return captureElement(page, loc, out, { padding, scale, keepPng });
    },
  };
}

export const shots = [
  // Text & structured inputs
  ctrlShot('ctrl-markdown', '[id$="markdown-control"]', 'form-runner/images/control-markdown.webp', { section: 'Text Controls' }),
  ctrlShot('ctrl-markdown-preview', '[id$="markdown-control"]', 'form-runner/images/control-markdown-preview.webp', {
    section: 'Text Controls',
    async before(page, loc) {
      await page.addStyleTag({ content: '.fr-xforms-inspector, .xbl-fr-xforms-inspector { display: none !important; }' });
      const previewTab = loc.locator('button, [role="tab"]').filter({ hasText: /^Preview$/i }).first();
      await previewTab.click();
      await page.waitForTimeout(350);
      await page.evaluate(() => document.activeElement?.blur?.());
      await page.mouse.move(5, 5);
      await page.waitForTimeout(150);
    },
  }),
  ctrlShot('ctrl-masked-input', '[id$="masked-input-control"]', 'form-runner/images/control-masked-input.webp', { section: 'Text Controls' }),
  ctrlShot('ctrl-code-input', '[id$="code-input-control"]', 'form-runner/images/control-code-input.webp', { section: 'Text Controls' }),
  ctrlShot('ctrl-tags-input', '[id$="tags-control"]', 'form-runner/images/control-tags-input.webp', { section: 'Text Controls' }),
  ctrlShot('ctrl-url', '[id$="url-control"]', 'form-runner/images/control-url.webp', { section: 'Text Controls' }),
  ctrlShot('ctrl-clipboard-copy', '[id$="input-clipboard-control"]', 'form-runner/images/control-clipboard-copy.webp', { section: 'Text Controls' }),
  ctrlShot('ctrl-autosize-textarea', '[id$="textarea-resize-control"]', 'form-runner/images/control-autosize-textarea.webp', { section: 'Text Controls' }),

  // Numeric & range
  ctrlShot('ctrl-quantity', '[id$="lot-mass-control"]', 'form-runner/images/control-quantity.webp', {
    path: SPEC_DATA_PATH,
    sessionKey: 'specialized-light',
  }),
  ctrlShot('ctrl-number-stepper', '[id$="numeric-stepper-control"]', 'form-runner/images/control-number-stepper.webp', { section: 'Number Controls' }),
  ctrlShot('ctrl-percentage', '[id$="percentage-control"]', 'form-runner/images/control-percentage.webp', { section: 'Number Controls' }),
  ctrlShot('ctrl-range', '[id$="slider-control"]', 'form-runner/images/control-range.webp', { section: 'Number Controls' }),

  // Date & time
  ctrlShot('ctrl-date-range', '[id$="processing-window-control"]', 'form-runner/images/control-date-range.webp', {
    path: SPEC_DATA_PATH,
    sessionKey: 'specialized-light',
  }),
  ctrlShot('ctrl-partial-date', '[id$="harvest-period-control"]', 'form-runner/images/control-partial-date.webp', {
    path: SPEC_DATA_PATH,
    sessionKey: 'specialized-light',
  }),
  {
    id: 'ctrl-year-month-year',
    group: 'controls-new',
    sessionKey: 'controls-light',
    output: 'form-runner/images/control-year-month-year.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureOnPath(page, baseUrl, CONTROLS_PATH, 'light');
      await selectWizardSection(page, 'Date and Time');
      return captureUnion(
        page,
        ['[id$="month-year-control"]', '[id$="year-control"]', '[id$="dropdown-year-control"]'],
        output,
        { padding: 16, scale, keepPng },
      );
    },
  },
  ctrlShot('ctrl-duration', '[id$="roast-duration-control"]', 'form-runner/images/control-duration.webp', {
    path: SPEC_DATA_PATH,
    sessionKey: 'specialized-light',
  }),

  // Selection, choice, boolean, color, rating, scale
  ctrlShot('ctrl-searchable-combobox', '[id$="searchable-combobox-control"]', 'form-runner/images/control-searchable-combobox.webp', { section: 'Dropdowns' }),
  ctrlShot('ctrl-compact-multiselect', '[id$="dropdown-multiple-closed-control"]', 'form-runner/images/control-compact-multiselect.webp', { section: 'Dropdowns' }),
  ctrlShot('ctrl-segmented-buttons', '[id$="segmented-buttons-control"]', 'form-runner/images/control-segmented-buttons.webp', { section: 'Single Selection' }),
  {
    id: 'ctrl-choice-cards',
    group: 'controls-new',
    sessionKey: 'controls-light',
    output: 'form-runner/images/control-choice-cards.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureOnPath(page, baseUrl, CONTROLS_PATH, 'light');
      await selectWizardSection(page, 'Single Selection');
      return captureUnion(
        page,
        ['[id$="choice-cards-control"]', '[id$="choice-cards-horizontal-control"]'],
        output,
        { padding: 16, scale, keepPng },
      );
    },
  },
  ctrlShot('ctrl-checkboxes-with-other', '[id$="checkboxes-with-other-control"]', 'form-runner/images/control-checkboxes-with-other.webp', { section: 'Multiple Selection' }),
  ctrlShot('ctrl-switch-input', '[id$="toggle-switch-control"]', 'form-runner/images/control-switch-input.webp', { section: 'Boolean, Rating, and Color' }),
  ctrlShot('ctrl-color', '[id$="color-picker-control"]', 'form-runner/images/control-color.webp', { section: 'Boolean, Rating, and Color' }),
  ctrlShot('ctrl-rating', '[id$="star-rating-control"]', 'form-runner/images/control-rating.webp', { section: 'Boolean, Rating, and Color' }),
  ctrlShot('ctrl-scale', '[id$="linear-scale-control"]', 'form-runner/images/control-scale.webp', { section: 'Boolean, Rating, and Color' }),

  // Signatures & agreements
  ctrlShot('ctrl-typed-signature', '[id$="typed-signature-control"]', 'form-runner/images/control-typed-signature.webp', { section: 'Signatures & Consent' }),
  ctrlShot('ctrl-agreement-checkbox', '[id$="agreement-checkbox-control"]', 'form-runner/images/control-agreement-checkbox.webp', { section: 'Signatures & Consent' }),

  // Audio, multi-image, rebuilt image annotation
  {
    id: 'ctrl-image-attachment-multiple',
    group: 'controls-new',
    sessionKey: 'controls-light',
    output: 'form-runner/images/control-image-attachment-multiple.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureOnPath(page, baseUrl, CONTROLS_PATH, 'light');
      await selectWizardSection(page, 'Images');
      return captureUnion(
        page,
        ['[id$="multiple-image-attachment-control"]', '[id$="multiple-image-attachment-carousel-control"]'],
        output,
        { padding: 16, scale, keepPng },
      );
    },
  },
  ctrlShot('ctrl-audio', '[id$="static-audio-control"]', 'form-runner/images/control-audio.webp', { section: 'Audio and Video' }),
  ctrlShot('ctrl-audio-attachment', '[id$="audio-attachment-control"]', 'form-runner/images/control-audio-attachment.webp', { section: 'Audio and Video' }),
  {
    id: 'ctrl-image-annotation-2026',
    group: 'controls-new',
    output: 'form-runner/images/control-image-annotation-2026.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon-features/image-annotation/new', { scheme: 'light', extraWaitMs: 600 });
      return captureElement(page, '.xbl-fr-wpaint', output, { padding: 16, scale, keepPng });
    },
  },
  {
    id: 'ctrl-image-annotation-2026-dark',
    group: 'controls-new',
    output: 'form-runner/images/control-image-annotation-2026-dark.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon-features/image-annotation/new', { scheme: 'dark', extraWaitMs: 600 });
      return captureElement(page, '.xbl-fr-wpaint', output, { padding: 16, scale, keepPng });
    },
  },

  // Utility: Hyperlink, QR code, Barcode
  ctrlShot('ctrl-hyperlink', '[id$="hyperlink-control"]', 'form-runner/images/control-hyperlink.webp', { section: 'Utility Controls' }),
  ctrlShot('ctrl-qr-code', '[id$="lot-qr-code-control"]', 'form-runner/images/control-qr-code.webp', {
    path: SPEC_DATA_PATH,
    sessionKey: 'specialized-light',
  }),
  ctrlShot('ctrl-barcode', '[id$="lot-barcode-control"]', 'form-runner/images/control-barcode.webp', {
    path: SPEC_DATA_PATH,
    sessionKey: 'specialized-light',
  }),
  {
    id: 'ctrl-dropdown-search-country-anim',
    group: 'controls-new',
    output: 'form-runner/component/images/dynamic-data-dropdown-search-country.webp',
    async run({ page, baseUrl, output, scale }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon-features/selection-controls/new', {
        scheme: 'light',
        viewport: { width: 1280, height: 900 },
        extraWaitMs: 900,
      });

      const ctrl = page.locator('[id$="venue-country-control"]').first();
      await ctrl.waitFor({ state: 'visible', timeout: 15000 });

      // Isolate just the Host Country control on a clean background with generous width and space below for its popover
      await page.evaluate(() => {
        const target = document.querySelector('[id$="venue-country-control"]');
        const td = target.closest('.fr-grid-td');
        const grid = target.closest('.xbl-fr-grid');
        const sec = target.closest('.xbl-fr-section');
        const style = document.createElement('style');
        style.textContent = `
          .fr-xforms-inspector, .xbl-fr-xforms-inspector, .fr-buttons, .navbar, .fr-ai-chat-toggle { display: none !important; }
          .orbeon .fr-view .xbl-fr-section { border: none !important; box-shadow: none !important; background: transparent !important; }
          .orbeon .fr-view .fr-section-title, .orbeon .fr-view .fr-section-label { display: none !important; }
        `;
        document.head.appendChild(style);
        // Hide other sections and sibling cells so the backdrop behind the popover is clean
        document.querySelectorAll('.xbl-fr-section').forEach((s) => {
          if (s !== sec) s.style.display = 'none';
        });
        if (grid) {
          grid.querySelectorAll('.fr-grid-td').forEach((c) => {
            if (c !== td) c.style.display = 'none';
          });
          grid.style.paddingBottom = '440px';
        }
        if (td) {
          td.style.gridColumn = '1 / span 6';
          td.style.width = '440px';
          td.style.maxWidth = '440px';
        }
        // Clear any initial value/hint clutter and simplify label to "Country"
        const lbl = target.querySelector('.xforms-label');
        if (lbl) lbl.textContent = 'Country';
        const hint = target.querySelector('.xforms-hint');
        if (hint) hint.style.display = 'none';
        document.activeElement?.blur?.();
      });

      // Clear pre-populated default value so the animation starts cleanly at "Please select:"
      const clearValueBtn = ctrl.locator('.fr-select1-picker-clear, button[aria-label*="Clear" i], .xbl-fr-databound-select1-clear').first();
      if (await clearValueBtn.count() && (await clearValueBtn.isVisible())) {
        await clearValueBtn.click();
        await waitForAjax(page, 400);
      } else {
        // Fallback: click the inline × button inside the trigger
        const xSpan = ctrl.locator('[class*="clear"]').first();
        if (await xSpan.count() && (await xSpan.isVisible())) {
          await xSpan.click();
          await waitForAjax(page, 400);
        }
      }
      await page.evaluate(() => document.activeElement?.blur?.());

      await ctrl.scrollIntoViewIfNeeded();
      await page.mouse.move(5, 5);
      await page.waitForTimeout(350);

      // Compute fixed clip box covering the control + complete open popover including bottom shadow
      const ctrlBox = await ctrl.boundingBox();
      const clip = {
        x: Math.max(0, Math.floor(ctrlBox.x - 16)),
        y: Math.max(0, Math.floor(ctrlBox.y - 14)),
        width: Math.ceil(ctrlBox.width + 32),
        height: 416,
      };

      const frameDir = path.join(TMP_DIR, 'country-search-anim');
      fs.rmSync(frameDir, { recursive: true, force: true });
      fs.mkdirSync(frameDir, { recursive: true });
      const frames = [];

      const snap = async (durationMs) => {
        const idx = String(frames.length).padStart(2, '0');
        const p = path.join(frameDir, `frame-${idx}.png`);
        await page.screenshot({ path: p, clip, animations: 'disabled' });
        frames.push({ path: p, duration: durationMs });
      };

      // Frame 0: Closed state ("Please select:")
      await snap(1100);

      // Frame 1: Open searchable dropdown popover
      const trigger = ctrl.locator('button[aria-haspopup="listbox"], .fr-select1-picker-trigger, button').first();
      await trigger.click();
      const searchInput = page.locator('.fr-select1-picker-popover input.fr-process-picker-search-input').first();
      await searchInput.waitFor({ state: 'visible', timeout: 10000 });
      await page.locator('.fr-select1-picker-popover [role="option"]').first().waitFor({ state: 'visible', timeout: 10000 });
      await waitForAjax(page, 400);
      await snap(950);

      // Frame 2: Type "s"
      await searchInput.press('s');
      await waitForAjax(page, 600);
      await snap(500);

      // Frame 3: Type "w" -> filters to Botswana, Swaziland, Sweden, Switzerland
      await searchInput.press('w');
      await waitForAjax(page, 700);
      await snap(750);

      // Step down through options until Switzerland is active/highlighted
      const options = page.locator('.fr-select1-picker-popover [role="option"]');
      const optCount = await options.count();
      let switzIdx = -1;
      for (let i = 0; i < optCount; i++) {
        const txt = (await options.nth(i).textContent())?.trim() || '';
        if (/^Switzerland$/i.test(txt)) {
          switzIdx = i;
          break;
        }
      }
      const steps = switzIdx > 0 ? switzIdx : 3;
      for (let s = 0; s < steps; s++) {
        await page.keyboard.press('ArrowDown');
        await page.waitForTimeout(180);
        await snap(s === steps - 1 ? 600 : 320);
      }

      // Select Switzerland with Enter -> closes popover cleanly
      await page.keyboard.press('Enter');
      await waitForAjax(page, 500);
      await page.mouse.move(5, 5);
      await page.waitForTimeout(200);
      await snap(2000);

      // Assemble frames into a crisp looping Animated WebP via Pillow
      const absOut = path.resolve(DOC_ROOT, output);
      fs.mkdirSync(path.dirname(absOut), { recursive: true });
      const manifestPath = path.join(frameDir, 'manifest.json');
      fs.writeFileSync(manifestPath, JSON.stringify({ frames, output: absOut }, null, 2));

      const dims = execFileSync(
        'python3',
        [
          '-c',
          `
import json
from PIL import Image
cfg = json.load(open(${JSON.stringify(manifestPath)}))
imgs = [Image.open(f['path']).convert('RGBA') for f in cfg['frames']]
durs = [f['duration'] for f in cfg['frames']]
imgs[0].save(
    cfg['output'],
    format='WEBP',
    save_all=True,
    append_images=imgs[1:],
    duration=durs,
    loop=0,
    quality=92,
    method=4,
)
print(f"{imgs[0].width}x{imgs[0].height}")
`,
        ],
        { encoding: 'utf8' }
      ).trim();

      const [width, height] = dims.split('x').map(Number);
      return {
        outRelPath: output,
        absOut,
        width,
        height,
        scale,
        recommendedMarkdown: `<figure><img src="${output}" alt="" width="${Math.round(width / scale)}"></figure>`,
      };
    },
  },
  {
    id: 'diagram-dropdown-combinations',
    group: 'controls-new',
    output: 'form-runner/component/images/dynamic-data-dropdown-search-combinations.webp',
    async run({ page, output, scale, keepPng }) {
      const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    background: #ffffff;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .diagram-wrap {
    width: 432px;
    height: 428px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #ffffff;
  }
  svg text {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  }
</style>
</head>
<body>
<div class="diagram-wrap" id="diagram">
  <svg width="432" height="428" viewBox="0 0 520 516" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <filter id="cardShadow" x="-4%" y="-4%" width="108%" height="108%">
        <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#1a2440" flood-opacity="0.06"/>
      </filter>
    </defs>

    <!-- Outer container representing all Searchable Dynamic Dropdown configurations -->
    <rect x="34" y="68" width="452" height="380" rx="20" fill="#f7f8fc" stroke="#cfd5e6" stroke-width="1.5" filter="url(#cardShadow)"/>

    <!-- Three overlapping feature circles (equilateral triangle of centers, side = r = 104) -->
    <!-- A: Service performs search -->
    <circle cx="208" cy="226" r="104" fill="#2b59c3" fill-opacity="0.09" stroke="#2b59c3" stroke-width="2"/>
    <!-- B: Open selection -->
    <circle cx="312" cy="226" r="104" fill="#d96b27" fill-opacity="0.08" stroke="#d96b27" stroke-width="2"/>
    <!-- C: Auto-select unique choice -->
    <circle cx="260" cy="316" r="104" fill="#6d52b8" fill-opacity="0.08" stroke="#6d52b8" stroke-width="2"/>

    <!-- Dashed connector lines to labels -->
    <line x1="156" y1="42" x2="176" y2="127" stroke="#2b59c3" stroke-width="1.5" stroke-dasharray="4 4" stroke-linecap="round"/>
    <line x1="364" y1="42" x2="344" y2="127" stroke="#d96b27" stroke-width="1.5" stroke-dasharray="4 4" stroke-linecap="round"/>
    <line x1="260" y1="422" x2="260" y2="470" stroke="#6d52b8" stroke-width="1.5" stroke-dasharray="4 4" stroke-linecap="round"/>

    <!-- Circle titles -->
    <text x="148" y="31" text-anchor="middle" font-size="14.5" font-weight="600" fill="#1e3f8f">Service performs search</text>
    <text x="372" y="31" text-anchor="middle" font-size="14.5" font-weight="600" fill="#a84e18">Open selection</text>
    <text x="260" y="492" text-anchor="middle" font-size="14.5" font-weight="600" fill="#523a94">Auto-select unique choice</text>

    <!-- Feasible region pills (1–6) -->
    <g font-size="14" font-weight="600" text-anchor="middle" dominant-baseline="central">
      <!-- Region 1: None -->
      <circle cx="72" cy="106" r="14" fill="#ffffff" stroke="#b9c2d9" stroke-width="1.25"/>
      <text x="72" y="106" fill="#2b3348">1</text>

      <!-- Region 2: Service performs search only -->
      <circle cx="164" cy="204" r="14" fill="#ffffff" fill-opacity="0.92" stroke="#2b59c3" stroke-opacity="0.45" stroke-width="1.25"/>
      <text x="164" y="204" fill="#1e3f8f">2</text>

      <!-- Region 3: Service performs search + Open selection -->
      <circle cx="260" cy="184" r="14" fill="#ffffff" fill-opacity="0.92" stroke="#7c637a" stroke-opacity="0.45" stroke-width="1.25"/>
      <text x="260" y="184" fill="#2b3348">3</text>

      <!-- Region 4: Open selection only -->
      <circle cx="356" cy="204" r="14" fill="#ffffff" fill-opacity="0.92" stroke="#d96b27" stroke-opacity="0.45" stroke-width="1.25"/>
      <text x="356" y="204" fill="#a84e18">4</text>

      <!-- Region 5: Auto-select unique choice only -->
      <circle cx="260" cy="368" r="14" fill="#ffffff" fill-opacity="0.92" stroke="#6d52b8" stroke-opacity="0.45" stroke-width="1.25"/>
      <text x="260" y="368" fill="#523a94">5</text>

      <!-- Region 6: Open selection + Auto-select unique choice (caution) -->
      <circle cx="312" cy="294" r="14" fill="#fffbeb" stroke="#d97706" stroke-width="1.5"/>
      <text x="312" y="294" fill="#92400e">6</text>

      <!-- Infeasible region: Service performs search + Auto-select unique choice -->
      <circle cx="208" cy="294" r="14" fill="#fef2f2" stroke="#dc2626" stroke-opacity="0.55" stroke-width="1.25"/>
      <text x="208" y="293.5" fill="#b91c1c" font-size="16" font-weight="700">×</text>

      <!-- Infeasible region: All three -->
      <circle cx="260" cy="256" r="14" fill="#fef2f2" stroke="#dc2626" stroke-opacity="0.55" stroke-width="1.25"/>
      <text x="260" y="255.5" fill="#b91c1c" font-size="16" font-weight="700">×</text>
    </g>
  </svg>
</div>
</body>
</html>`;
      await page.setViewportSize({ width: 600, height: 600 });
      await page.setContent(html, { waitUntil: 'load' });
      await page.waitForTimeout(150);
      return captureElement(page, '#diagram', output, { padding: 4, scale, keepPng });
    },
  },
];
