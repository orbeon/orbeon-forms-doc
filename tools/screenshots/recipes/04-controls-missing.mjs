import { gotoOrbeon, captureElement, capturePage, selectWizardSection } from '../lib/capture.mjs';

const CONTROLS_PATH = '/fr/orbeon-features/controls/new';

async function ensureControls(page, baseUrl) {
  const cur = page.url();
  if (!cur.includes(CONTROLS_PATH) || !cur.includes('fr-color-scheme=light')) {
    await gotoOrbeon(page, baseUrl, CONTROLS_PATH, { scheme: 'light', extraWaitMs: 600 });
  }
}

function missingCtrlShot(id, selector, output, { section = null, padding = 16 } = {}) {
  return {
    id,
    group: 'controls-missing',
    sessionKey: 'controls-missing-light',
    output,
    async run({ page, baseUrl, output: out, scale, keepPng }) {
      await ensureControls(page, baseUrl);
      await selectWizardSection(page, section);
      const loc = page.locator(selector).first();
      await loc.waitFor({ state: 'visible', timeout: 10000 });
      await loc.scrollIntoViewIfNeeded();
      return captureElement(page, loc, out, { padding, scale, keepPng });
    },
  };
}

export const shots = [
  // Previously imageless component docs
  missingCtrlShot('ctrl-rich-text-editor', '[id$="htmlarea-control"]', 'form-runner/images/control-rich-text-editor.webp', { section: 'Text Controls' }),
  missingCtrlShot('ctrl-date-and-time', '[id$="datetime-control"]', 'form-runner/images/control-date-and-time.webp', { section: 'Date and Time' }),
  missingCtrlShot('ctrl-fields-date', '[id$="fields-date-control"]', 'form-runner/images/control-fields-date.webp', { section: 'Date and Time' }),
  missingCtrlShot('ctrl-timestamp', '[id$="timestamp-control"]', 'form-runner/images/control-timestamp.webp', { section: 'Date and Time' }),
  missingCtrlShot('ctrl-box-select', '[id$="scrollable-checkboxes-control"]', 'form-runner/images/control-box-select.webp', { section: 'Multiple Selection' }),
  missingCtrlShot('ctrl-country', '[id$="country-control"]', 'form-runner/images/control-country.webp', { section: 'International Controls' }),
  missingCtrlShot('ctrl-phone', '[id$="phone-control"]', 'form-runner/images/control-phone.webp', { section: 'International Controls' }),
  missingCtrlShot('ctrl-iban', '[id$="iban-control"]', 'form-runner/images/control-iban.webp', { section: 'International Controls' }),
  missingCtrlShot('ctrl-us-phone', '[id$="us-phone-control"]', 'form-runner/images/control-us-phone.webp', { section: 'US Controls' }),
  missingCtrlShot('ctrl-static-image', '[id$="static-image-control"]', 'form-runner/images/control-static-image.webp', { section: 'Images' }),
  missingCtrlShot('ctrl-explanation', '[id$="explanatory-text-control"]', 'form-runner/images/control-explanation.webp', { section: 'Utility Controls' }),

  // Wizard component & Repeater component (previously imageless)
  {
    id: 'ctrl-wizard-overview',
    group: 'controls-missing',
    output: 'form-runner/images/control-wizard-overview.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon-features/wizard-and-navigation/edit/d42a01c5e1ec4b219f01e1a2b3c4d601', {
        scheme: 'light',
        extraWaitMs: 600,
      });
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'ctrl-repeater-overview',
    group: 'controls-missing',
    output: 'form-runner/images/control-repeater-overview.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon-features/repeats-in-practice/edit/d44a01c5e1ec4b219f01e1a2b3c4d601', {
        scheme: 'light',
        extraWaitMs: 600,
      });
      return captureElement(page, '.fr-repeat-table, .fr-repeat-multiple-rows, .xbl-fr-grid:has(.fr-repeat-add-row)', output, { padding: 16, scale, keepPng });
    },
  },
];
