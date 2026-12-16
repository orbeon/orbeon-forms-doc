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
];
