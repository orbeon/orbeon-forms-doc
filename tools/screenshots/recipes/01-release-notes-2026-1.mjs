import { gotoOrbeon, capturePage, selectWizardSection, waitForAjax } from '../lib/capture.mjs';

const CONTROLS_PATH = '/fr/orbeon-features/controls/new';
const EXPENSE_FB = '/fr/orbeon/builder/edit/9de81c414b44318ef24b08acc6554a75c8282013';

async function ensureControls(page, baseUrl) {
  const cur = page.url();
  if (!cur.includes(CONTROLS_PATH) || !cur.includes('fr-color-scheme=light')) {
    await gotoOrbeon(page, baseUrl, CONTROLS_PATH, { scheme: 'light', extraWaitMs: 600 });
  }
}

export const shots = [
  {
    id: 'rn-theme-2026-light',
    group: 'release-notes',
    output: 'release-notes/images/2026.1/theme-2026-light.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon-demos/expense-report/new', { scheme: 'light', extraWaitMs: 700 });
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'rn-theme-2026-dark',
    group: 'release-notes',
    output: 'release-notes/images/2026.1/theme-2026-dark.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon-demos/expense-report/new', { scheme: 'dark', extraWaitMs: 700 });
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'rn-alerts-error-summary',
    group: 'release-notes',
    output: 'release-notes/images/2026.1/alerts-error-summary.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon-features/validation-and-alerts/edit/d41a01c5e1ec4b219f01e1a2b3c4d601', {
        scheme: 'light',
        extraWaitMs: 700,
      });
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'rn-landing-page',
    group: 'release-notes',
    output: 'release-notes/images/2026.1/landing-page.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/', { scheme: 'light', extraWaitMs: 700 });
      const demosTab = page.locator('[role="tab"], .nav-tabs a, .nav-tabs button').filter({ hasText: /Demos/i }).first();
      if (await demosTab.count()) {
        await demosTab.click();
        await waitForAjax(page, 600);
      }
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'rn-form-builder-workspace',
    group: 'release-notes',
    output: 'release-notes/images/2026.1/form-builder-workspace.webp',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      if (context) {
        await context.setExtraHTTPHeaders({
          'Orbeon-Username': 'alice',
          'Orbeon-Roles': 'orbeon-admin,orbeon-user',
        });
      }
      await gotoOrbeon(page, baseUrl, EXPENSE_FB, { scheme: 'light', extraWaitMs: 1200 });
      await page.addStyleTag({ content: '.fr-xforms-inspector, .xbl-fr-xforms-inspector { display: none !important; }' });
      const firstCell = page.locator('.fb-main-inner .fr-grid-td:has(.xforms-control)').first();
      if (await firstCell.count()) {
        await firstCell.click();
        await waitForAjax(page, 400);
      }
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'rn-form-builder-dark',
    group: 'release-notes',
    output: 'release-notes/images/2026.1/form-builder-dark.webp',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      if (context) {
        await context.setExtraHTTPHeaders({
          'Orbeon-Username': 'alice',
          'Orbeon-Roles': 'orbeon-admin,orbeon-user',
        });
      }
      await gotoOrbeon(page, baseUrl, EXPENSE_FB, { scheme: 'dark', extraWaitMs: 1200 });
      await page.addStyleTag({ content: '.fr-xforms-inspector, .xbl-fr-xforms-inspector { display: none !important; }' });
      const firstCell = page.locator('.fb-main-inner .fr-grid-td:has(.xforms-control)').first();
      if (await firstCell.count()) {
        await firstCell.click();
        await waitForAjax(page, 400);
      }
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'rn-admin-console',
    group: 'release-notes',
    output: 'release-notes/images/2026.1/admin-console.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/console', { scheme: 'light', extraWaitMs: 700 });
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'rn-forms-analytics',
    group: 'release-notes',
    output: 'release-notes/images/2026.1/forms-analytics.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/analytics', { scheme: 'light', extraWaitMs: 700 });
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'rn-form-data-analytics',
    group: 'release-notes',
    output: 'release-notes/images/2026.1/form-data-analytics.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon-demos/survey/analytics', { scheme: 'light', extraWaitMs: 900 });
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'rn-configuration-ui',
    group: 'release-notes',
    output: 'release-notes/images/2026.1/configuration-ui.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon/configuration/new', { scheme: 'light', extraWaitMs: 800 });
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'rn-repeated-grid-dnd',
    group: 'release-notes',
    output: 'release-notes/images/2026.1/repeated-grid-dnd.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon-features/repeats-in-practice/edit/d44a01c5e1ec4b219f01e1a2b3c4d601', {
        scheme: 'light',
        extraWaitMs: 700,
      });
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'rn-controls-text-new',
    group: 'release-notes',
    sessionKey: 'rn-controls',
    output: 'release-notes/images/2026.1/controls-text-new.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureControls(page, baseUrl);
      await selectWizardSection(page, 'Text Controls');
      await waitForAjax(page, 300);
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'rn-controls-number',
    group: 'release-notes',
    sessionKey: 'rn-controls',
    output: 'release-notes/images/2026.1/controls-number.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureControls(page, baseUrl);
      await selectWizardSection(page, 'Number Controls');
      await waitForAjax(page, 300);
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'rn-controls-date-time',
    group: 'release-notes',
    sessionKey: 'rn-controls',
    output: 'release-notes/images/2026.1/controls-date-time.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureControls(page, baseUrl);
      await selectWizardSection(page, 'Date and Time');
      await waitForAjax(page, 300);
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'rn-controls-boolean-rating-color',
    group: 'release-notes',
    sessionKey: 'rn-controls',
    output: 'release-notes/images/2026.1/controls-boolean-rating-color.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureControls(page, baseUrl);
      await selectWizardSection(page, 'Boolean, Rating, and Color');
      await waitForAjax(page, 300);
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'rn-controls-international',
    group: 'release-notes',
    sessionKey: 'rn-controls',
    output: 'release-notes/images/2026.1/controls-international.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureControls(page, baseUrl);
      await selectWizardSection(page, 'International Controls');
      await waitForAjax(page, 300);
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'rn-controls-signatures',
    group: 'release-notes',
    sessionKey: 'rn-controls',
    output: 'release-notes/images/2026.1/controls-signatures.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureControls(page, baseUrl);
      await selectWizardSection(page, 'Signatures & Consent');
      await waitForAjax(page, 300);
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'rn-controls-utility',
    group: 'release-notes',
    sessionKey: 'rn-controls',
    output: 'release-notes/images/2026.1/controls-utility.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureControls(page, baseUrl);
      await selectWizardSection(page, 'Utility Controls');
      await waitForAjax(page, 300);
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'rn-controls-image-lightbox',
    group: 'release-notes',
    sessionKey: 'rn-controls',
    output: 'release-notes/images/2026.1/controls-image-lightbox.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureControls(page, baseUrl);
      await selectWizardSection(page, 'Attachments');
      await waitForAjax(page, 400);
      await selectWizardSection(page, 'Images');
      await waitForAjax(page, 600);

      // Hide XForms Inspector bar if globally enabled on the test server
      await page.evaluate(() => {
        document.querySelectorAll('.fr-xforms-inspector').forEach((el) => {
          el.style.display = 'none';
        });
      });

      // Open the lightbox from the Multiple Image Attachments control on the 2nd image (2 / 4)
      // so both Previous and Next carousel arrows and the multi-image counter are clearly shown
      const multiCtrl = page.locator('[id*="multiple-image-attachment-control"]').first();
      const imgs = multiCtrl.locator('img:visible');
      const imgCount = await imgs.count();
      const targetImg = imgCount >= 2 ? imgs.nth(1) : imgs.first();
      await targetImg.scrollIntoViewIfNeeded();
      await targetImg.click();
      await waitForAjax(page, 600);

      // Wait for lightbox dialog/overlay to be visible
      await page.locator('dialog[open], .fr-lightbox, [class*="lightbox"]:visible').first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
      await page.mouse.move(5, 5);
      await page.waitForTimeout(300);

      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
];
