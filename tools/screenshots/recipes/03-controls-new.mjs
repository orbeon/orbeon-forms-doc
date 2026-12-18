import { gotoOrbeon, captureElement, captureUnion, selectWizardSection } from '../lib/capture.mjs';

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
];
