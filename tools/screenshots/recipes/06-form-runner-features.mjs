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
  {
    id: 'fr-ai-assistant',
    group: 'form-runner',
    output: 'form-runner/images/fr-ai-assistant.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      let postTurn = 0;
      await page.route('**/fr/service/ai/chat**', async (route) => {
        const req = route.request();
        if (req.method() === 'GET') {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              enabled: true,
              model: 'gemini-3.8-flash',
              maxToolTurns: 25,
            }),
          });
          return;
        }
        postTurn += 1;
        if (postTurn === 1) {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              choices: [
                {
                  message: {
                    role: 'assistant',
                    content: null,
                    tool_calls: [
                      {
                        id: 'call_update_trip',
                        type: 'function',
                        function: {
                          name: 'data_update',
                          arguments: JSON.stringify({
                            updates: [
                              { control: 'employee-name', value: 'Elena Rostova' },
                              { control: 'department', value: 'engineering' },
                              { control: 'trip-purpose', value: 'Q4 Customer Workshop in Zurich' },
                              { control: 'destination-country', value: 'CH' },
                              { control: 'trip-dates', value: '2026-10-12/2026-10-16' },
                              { control: 'reimbursement-currency', value: 'USD' },
                              { control: 'expense-date', value: '2026-10-12', iterations: [1] },
                              { control: 'expense-category', value: '6210', iterations: [1] },
                              { control: 'merchant', value: 'Swiss International Air Lines', iterations: [1] },
                              { control: 'payment-method', value: 'corp-card', iterations: [1] },
                              { control: 'expense-amount', value: '640.00', iterations: [1] },
                              { control: 'business-justification', value: 'Round-trip flight for Q4 customer workshop in Zurich', iterations: [1] },
                            ],
                          }),
                        },
                      },
                    ],
                  },
                },
              ],
            }),
          });
        } else if (postTurn === 2) {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              choices: [
                {
                  message: {
                    role: 'assistant',
                    content: null,
                    tool_calls: [
                      {
                        id: 'call_validate_trip',
                        type: 'function',
                        function: {
                          name: 'data_validate',
                          arguments: '{}',
                        },
                      },
                    ],
                  },
                },
              ],
            }),
          });
        } else {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              choices: [
                {
                  message: {
                    role: 'assistant',
                    content:
                      "I've filled in your **Travel & Expense Report** for the Zurich trip:\n\n" +
                      '- **Employee:** Elena Rostova (Platform Engineering)\n' +
                      '- **Trip:** Q4 Customer Workshop in Zurich — Switzerland, Oct 12–16, 2026 (`USD`)\n' +
                      '- **Expense #1:** `$640.00` — Swiss International Air Lines (*Airfare & High-Speed Rail*, Corporate Card)\n\n' +
                      'Validation reports 2 required fields remaining at the bottom (*Policy Certification* and *Employee Digital Signature*). Would you like to add your hotel or meal receipts next?',
                  },
                },
              ],
            }),
          });
        }
      });

      await gotoOrbeon(page, baseUrl, '/fr/orbeon-demos/expense-report/new', {
        scheme: 'light',
        extraWaitMs: 1200,
      });
      await page.addStyleTag({ content: '.fr-xforms-inspector, .xbl-fr-xforms-inspector { display: none !important; }' });

      // Open the Form Runner AI Assistant drawer
      const toggleBtn = page.locator('button.fr-ai-chat-toggle').first();
      await toggleBtn.waitFor({ state: 'visible', timeout: 15000 });
      await toggleBtn.click();

      // Wait for <deep-chat> and its shadow-DOM text input to finish mounting
      const chatInput = page.locator('aside.fr-ai-chat-drawer deep-chat #text-input');
      await chatInput.waitFor({ state: 'visible', timeout: 20000 });
      await page.waitForTimeout(500);

      // Submit a realistic user prompt and let real WebMCP tools update the live form
      await chatInput.click();
      await page.keyboard.type(
        'Fill out my Zurich workshop trip for Elena Rostova (Platform Engineering), Oct 12–16, 2026 in USD, and add a $640 Swiss International Air Lines flight on Oct 12 paid by corporate card.',
        { delay: 2 }
      );
      await page.keyboard.press('Enter');

      // Wait until the assistant's final reply renders in Deep Chat
      await page.locator('aside.fr-ai-chat-drawer deep-chat').getByText(/Tools used:/i).waitFor({
        state: 'visible',
        timeout: 20000,
      });
      await waitForAjax(page, 800);
      await page.evaluate(() => document.activeElement?.blur?.());
      await page.mouse.move(5, 5);
      await page.waitForTimeout(300);

      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'fr-detail-thumbnail',
    group: 'form-runner',
    output: 'form-runner/images/fr-detail-thumbnail.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon-demos/expense-report/new', {
        scheme: 'light',
        viewport: { width: 1280, height: 900 },
        extraWaitMs: 1000,
      });
      await page.addStyleTag({
        content: `
          .fr-xforms-inspector, .xbl-fr-xforms-inspector,
          .fr-buttons, .fr-ai-chat-toggle { display: none !important; }
        `,
      });
      await page.mouse.move(5, 5);
      await page.waitForTimeout(250);
      return capturePage(page, output, { width: 1280, height: 430, scale, keepPng });
    },
  },
  {
    id: 'fr-summary-thumbnail',
    group: 'form-runner',
    output: 'form-runner/images/fr-summary-thumbnail.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon-demos/bookshelf/summary', {
        scheme: 'light',
        viewport: { width: 1280, height: 900 },
        extraWaitMs: 1000,
      });
      await page.addStyleTag({
        content: '.fr-xforms-inspector, .xbl-fr-xforms-inspector, .fr-buttons { display: none !important; }',
      });
      await page.mouse.move(5, 5);
      await page.waitForTimeout(250);
      return capturePage(page, output, { width: 1280, height: 430, scale, keepPng });
    },
  },
  {
    id: 'fr-navbar-search-navigation',
    group: 'form-runner',
    output: 'form-runner/images/navbar-search-navigation.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon-demos/bookshelf/summary', {
        scheme: 'light',
        viewport: { width: 1280, height: 900 },
        extraWaitMs: 900,
      });
      // Open the 2nd row ("Divine Comedy") so both Previous (<) and Next (>) controls are enabled
      const secondRowLink = page.locator('a, td').filter({ hasText: /^Divine Comedy$/ }).first();
      await secondRowLink.waitFor({ state: 'visible', timeout: 15000 });
      await secondRowLink.click();
      await page.waitForURL(/\/bookshelf\/(edit|view)\//, { timeout: 25000 });
      await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
      await waitForAjax(page, 1000);
      await page.addStyleTag({
        content: `
          .fr-xforms-inspector, .xbl-fr-xforms-inspector,
          .fr-buttons, .fr-ai-chat-toggle { display: none !important; }
        `,
      });
      await page.evaluate(() => document.activeElement?.blur?.());
      await page.mouse.move(5, 5);
      await page.waitForTimeout(300);
      return capturePage(page, output, { width: 1280, height: 520, scale, keepPng });
    },
  },
];
