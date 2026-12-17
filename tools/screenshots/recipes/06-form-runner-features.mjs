import { gotoOrbeon, capturePage, captureElement, waitForAjax } from '../lib/capture.mjs';

export const shots = [
  {
    id: 'fr-landing-2026-light',
    group: 'form-runner',
    output: 'form-runner/images/landing-2026-light.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/', { scheme: 'light', extraWaitMs: 800 });
      const demosTab = page.locator('[role="tab"], .nav-tabs a, .nav-tabs button').filter({ hasText: /Demos/i }).first();
      if (await demosTab.count()) {
        await demosTab.click();
        await waitForAjax(page, 600);
      }
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'fr-landing-2026-dark',
    group: 'form-runner',
    output: 'form-runner/images/landing-2026-dark.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/', { scheme: 'dark', extraWaitMs: 800 });
      const demosTab = page.locator('[role="tab"], .nav-tabs a, .nav-tabs button').filter({ hasText: /Demos/i }).first();
      if (await demosTab.count()) {
        await demosTab.click();
        await waitForAjax(page, 600);
      }
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'fr-summary-2026',
    group: 'form-runner',
    output: 'form-runner/images/summary-2026.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon-demos/bookshelf/summary', { scheme: 'light', extraWaitMs: 800 });
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'fr-published-forms-2026',
    group: 'form-runner',
    output: 'form-runner/images/published-forms-2026.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/forms', { scheme: 'light', extraWaitMs: 800 });
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'fr-forms-admin-2026',
    group: 'form-runner',
    output: 'form-runner/images/forms-admin-2026.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/admin', { scheme: 'light', extraWaitMs: 800 });
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'fr-detail-page-2026',
    group: 'form-runner',
    output: 'form-runner/images/detail-page-2026.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon-demos/expense-report/new', { scheme: 'light', extraWaitMs: 800 });
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'fr-detail-page-dark-2026',
    group: 'form-runner',
    output: 'form-runner/images/detail-page-dark-2026.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon-demos/expense-report/new', { scheme: 'dark', extraWaitMs: 800 });
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'fr-mobile-responsive-2026',
    group: 'form-runner',
    viewport: { width: 390, height: 844 },
    output: 'form-runner/images/mobile-responsive-2026.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon-demos/expense-report/new', {
        scheme: 'light',
        viewport: { width: 390, height: 844 },
        extraWaitMs: 800,
      });
      return capturePage(page, output, { width: 390, height: 844, scale, keepPng });
    },
  },
  {
    id: 'fr-localization-french-2026',
    group: 'form-runner',
    output: 'form-runner/images/localization-french-2026.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon-demos/expense-report/new', {
        scheme: 'light',
        params: { 'fr-language': 'fr' },
        extraWaitMs: 800,
      });
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'fr-navbar-color-scheme',
    group: 'form-runner',
    output: 'form-runner/images/navbar-color-scheme-2026.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon-demos/expense-report/new', { scheme: 'light', extraWaitMs: 600 });
      return captureElement(page, '.navbar', output, { padding: 4, scale, keepPng });
    },
  },
  {
    id: 'fr-pdf-header-footer-editor',
    group: 'form-runner',
    output: 'form-runner/images/pdf-header-footer-editor.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon/configuration/new', { scheme: 'light', extraWaitMs: 800 });
      const pdfNav = page.getByText('PDF Generation', { exact: true }).first();
      await pdfNav.click();
      await waitForAjax(page, 600);
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'fr-validation-alerts-2026',
    group: 'form-runner',
    output: 'form-runner/images/validation-alerts-2026.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon-features/validation-and-alerts/edit/d41a01c5e1ec4b219f01e1a2b3c4d601', {
        scheme: 'light',
        extraWaitMs: 800,
      });
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'fr-responsive-fb-test-mobile',
    group: 'form-runner',
    output: 'form-runner/images/fr-responsive-fb-test-mobile.webp',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      if (context) {
        await context.setExtraHTTPHeaders({
          'Orbeon-Username': 'alice',
          'Orbeon-Roles': 'orbeon-admin,orbeon-user',
        });
      }
      await gotoOrbeon(page, baseUrl, '/fr/orbeon/builder/edit/9de81c414b44318ef24b08acc6554a75c8282013', {
        scheme: 'light',
        extraWaitMs: 1200,
      });
      await page.addStyleTag({ content: '.fr-xforms-inspector, .xbl-fr-xforms-inspector { display: none !important; }' });
      const testBtn = page.locator('.fr-buttons button').filter({ hasText: /\bTest\b/i }).first();
      await testBtn.click();
      await waitForAjax(page, 1400);
      const testMenuItem = page.locator('.dropdown-menu.show a, .dropdown-menu.show button').filter({ hasText: /^Test$/i }).first();
      if (await testMenuItem.count()) {
        await testMenuItem.click();
        await waitForAjax(page, 1400);
      }
      const mobileBtn = page.locator('[data-preview-mode="mobile"]').first();
      await mobileBtn.waitFor({ state: 'visible', timeout: 15000 });
      await mobileBtn.click();
      await waitForAjax(page, 800);
      // Hide XForms inspector inside the preview iframe if enabled
      for (const frame of page.frames()) {
        if (frame !== page.mainFrame()) {
          await frame.addStyleTag({ content: '.fr-xforms-inspector, .xbl-fr-xforms-inspector { display: none !important; }' }).catch(() => {});
        }
      }
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'fr-responsive-theme-preview-mobile',
    group: 'form-runner',
    output: 'form-runner/images/fr-responsive-theme-preview-mobile.webp',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      if (context) {
        await context.setExtraHTTPHeaders({
          'Orbeon-Username': 'alice',
          'Orbeon-Roles': 'orbeon-admin,orbeon-user',
        });
      }
      await gotoOrbeon(page, baseUrl, '/fr/orbeon/configuration/new', {
        scheme: 'light',
        extraWaitMs: 1000,
      });
      await page.addStyleTag({ content: '.fr-xforms-inspector, .xbl-fr-xforms-inspector { display: none !important; }' });
      const appearanceNav = page.getByText('Appearance & Theme', { exact: true }).first();
      await appearanceNav.click();
      await waitForAjax(page, 600);
      const openThemeBtn = page.locator('button:visible').filter({ hasText: /Open theme editor/i }).first();
      await openThemeBtn.waitFor({ state: 'visible', timeout: 15000 });
      await openThemeBtn.click();
      await waitForAjax(page, 1500);
      const mobileBtn = page.locator('.fr-theme-editor-toolbar-btn[data-value="mobile"]').first();
      await mobileBtn.waitFor({ state: 'visible', timeout: 15000 });
      // Wait for light preview iframe content to render
      const previewFrame = page.frameLocator('iframe.fr-theme-editor-preview-frame[data-scheme="light"]');
      await previewFrame.locator('.fr-section-title').first().waitFor({ state: 'visible', timeout: 20000 });
      await mobileBtn.click();
      await waitForAjax(page, 800);
      for (const frame of page.frames()) {
        if (frame !== page.mainFrame()) {
          await frame.addStyleTag({ content: '.fr-xforms-inspector, .xbl-fr-xforms-inspector { display: none !important; }' }).catch(() => {});
        }
      }
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
];
