import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gotoOrbeon, capturePage, captureElement, captureDialog, waitForAjax } from '../lib/capture.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CELL_ALIGNMENT_FIXTURE = path.resolve(__dirname, '../fixtures/cell-alignment-demo.xhtml');

const EXPENSE_FB = '/fr/orbeon/builder/edit/9de81c414b44318ef24b08acc6554a75c8282013';
const SERVICES_FB = '/fr/orbeon/builder/edit/bf27fe61cf153db2c9fd41d57fdd66aed527d7b7';
const SELECTION_FB = '/fr/orbeon/builder/edit/7d9e4f2a1b8c6e3d5a0f9b2c4e6d8a1f3b5c7d9e';
const BUILDING_PERMIT_FB = '/fr/orbeon/builder/edit/73dfe9ffc8fe0356846ab6a7d1a400b99812fd72';

async function openAdvancedButton(page, labelRegex) {
  const advTab = page
    .locator('.fb-toolbox [role="tab"], .fb-toolbox .nav-tabs a, .fb-toolbox .nav-tabs button')
    .filter({ hasText: /^Advanced$/i })
    .first();
  if (await advTab.count()) {
    await advTab.click();
    await waitForAjax(page, 350);
  }
  const btn = page.locator('.fb-toolbox button:visible').filter({ hasText: labelRegex }).first();
  await btn.click();
  await waitForAjax(page, 600);
}

export const shots = [
  {
    id: 'fb-workspace-2026',
    group: 'form-builder',
    output: 'form-builder/images/fb-workspace-2026.webp',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      if (context) {
        await context.setExtraHTTPHeaders({
          'Orbeon-Username': 'alice',
          'Orbeon-Roles': 'orbeon-admin,orbeon-user',
        });
      }
      await gotoOrbeon(page, baseUrl, EXPENSE_FB, { scheme: 'light', extraWaitMs: 1200 });
      await page.addStyleTag({ content: '.fr-xforms-inspector, .xbl-fr-xforms-inspector { display: none !important; }' });
      // Click a control cell so the top mini-toolbar is active
      const firstCell = page.locator('.fb-main-inner .fr-grid-td:has(.xforms-control)').first();
      if (await firstCell.count()) {
        await firstCell.click();
        await waitForAjax(page, 400);
      }
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'fb-workspace-dark',
    group: 'form-builder',
    output: 'form-builder/images/fb-workspace-dark.webp',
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
    id: 'fb-toolbox-2026',
    group: 'form-builder',
    output: 'form-builder/images/fb-toolbox-2026.webp',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      if (context) {
        await context.setExtraHTTPHeaders({
          'Orbeon-Username': 'alice',
          'Orbeon-Roles': 'orbeon-admin,orbeon-user',
        });
      }
      await gotoOrbeon(page, baseUrl, EXPENSE_FB, { scheme: 'light', extraWaitMs: 1000 });
      await page.addStyleTag({ content: '.fr-xforms-inspector, .xbl-fr-xforms-inspector { display: none !important; }' });

      // Truncate cleanly right after the Text Controls group so no control row is sliced in half
      const toolboxBox = await page.locator('.fb-toolbox').first().boundingBox();
      const textGroup = page
        .locator('.fb-toolbox .fb-tools')
        .filter({ hasText: /TEXT CONTROLS/i })
        .first();
      const textBox = await textGroup.boundingBox();
      const paddingTop = 4;
      const maxHeight =
        toolboxBox && textBox
          ? Math.round(textBox.y + textBox.height - toolboxBox.y + paddingTop + 12)
          : 500;

      return captureElement(page, '.fb-toolbox', output, {
        paddingTop,
        paddingLeft: 4,
        paddingRight: 1,
        paddingBottom: 0,
        maxHeight,
        scale,
        keepPng,
      });
    },
  },
  {
    id: 'fb-quick-insert',
    group: 'form-builder',
    output: 'form-builder/images/fb-quick-insert.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, EXPENSE_FB, { scheme: 'light', extraWaitMs: 1000 });
      await page.keyboard.press('Meta+k');
      await waitForAjax(page, 400);
      let palette = page.locator('.fb-quick-insert-panel').first();
      if (!(await palette.isVisible().catch(() => false))) {
        await page.keyboard.press('Control+k');
        await waitForAjax(page, 400);
        palette = page.locator('.fb-quick-insert-panel').first();
      }
      await palette.waitFor({ state: 'visible', timeout: 10000 });
      return captureElement(page, palette, output, { padding: 12, scale, keepPng });
    },
  },
  {
    id: 'fb-controls-overview',
    group: 'form-builder',
    output: 'form-builder/images/fb-controls-overview.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, EXPENSE_FB, { scheme: 'light', extraWaitMs: 1000 });
      await openAdvancedButton(page, /Controls Overview/i);
      const dlg = page.locator('dialog[open]').last();
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-check-form',
    group: 'form-builder',
    output: 'form-builder/images/fb-check-form.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, EXPENSE_FB, { scheme: 'light', extraWaitMs: 1000 });
      await openAdvancedButton(page, /Check Form/i);
      const dlg = page.locator('dialog[open]').last();
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-buttons-editor',
    group: 'form-builder',
    output: 'form-builder/images/fb-buttons-editor.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, EXPENSE_FB, { scheme: 'light', extraWaitMs: 1000 });
      await openAdvancedButton(page, /Buttons/i);
      const dlg = page.locator('dialog[open]').last();
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-process-editor',
    group: 'form-builder',
    output: 'form-builder/images/fb-process-editor.webp',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      if (context) {
        await context.setExtraHTTPHeaders({
          'Orbeon-Username': 'alice',
          'Orbeon-Roles': 'orbeon-admin',
        });
      }
      await gotoOrbeon(page, baseUrl, EXPENSE_FB, {
        scheme: 'light',
        viewport: { width: 1440, height: 1500 },
        extraWaitMs: 1000,
      });
      await openAdvancedButton(page, /Processes/i);
      const dlg = page.locator('dialog[open]').last();
      await dlg.waitFor({ state: 'visible', timeout: 10000 });

      const saveFinalCode = [
        'require-uploads',
        'then validate-all',
        'then save',
        'then new-to-edit',
        'then if ("xxf:open-dialogs() = 0") then success-message("save-success")',
        'recover (',
        '    error-message("database-error")',
        '    then terminate-with-failure',
        ')',
      ].join('\n');

      const submitExpenseCode = [
        'require-uploads',
        'then validate-all',
        'then save',
        'then if ("$total-amount > 1000") then (',
        '    set-workflow-stage(name = "pending-approval")',
        '    then email(template = "manager-approval")',
        ') else (',
        '    set-workflow-stage(name = "approved")',
        '    then email(template = "receipt")',
        ')',
        'then change-mode(mode = "confirmation")',
        'recover (',
        '    error-message("database-error")',
        '    then terminate-with-failure',
        ')',
      ].join('\n');

      const fillProcess = async (name, code) => {
        const nameInput = dlg.locator('[id*="fr-process-name"] input:visible, input[id*="fr-process-name"]:visible').first();
        await nameInput.fill(name);
        await nameInput.press('Tab');
        await waitForAjax(page, 300);

        const codeTab = dlg.locator('.fr-process-mode-tab button:visible, .fr-process-mode-tab:visible').filter({ hasText: /^Code$/i }).first();
        await codeTab.click();
        await waitForAjax(page, 400);

        const ta = dlg.locator('.fr-process-text-textarea textarea:visible, textarea:visible').first();
        await ta.waitFor({ state: 'visible', timeout: 8000 });
        await ta.fill(code);
        await ta.press('Tab');
        await waitForAjax(page, 500);
      };

      // Populate first process: submit-expense (realistic multi-step with condition + else group + recover group)
      await fillProcess('submit-expense', submitExpenseCode);

      // Add second process: built-in save-final so the sidebar lists multiple processes
      const addOneBtn = dlg.locator('button:visible, a:visible').filter({ hasText: /\+ Add One|Add One/i }).first();
      if (await addOneBtn.count()) {
        await addOneBtn.click();
        await waitForAjax(page, 500);
        await fillProcess('save-final', saveFinalCode);
      }

      // Switch to submit-expense Visual tab for primary screenshot (fb-process-editor.webp)
      const submitTab = dlg.locator('a:visible, button:visible').filter({ hasText: /^submit-expense$/i }).first();
      if (await submitTab.count()) {
        await submitTab.click();
        await waitForAjax(page, 450);
      }
      const visualTab = dlg.locator('.fr-process-mode-tab button:visible, .fr-process-mode-tab:visible').filter({ hasText: /^Visual$/i }).first();
      await visualTab.click();
      await waitForAjax(page, 600);

      await page.evaluate(() => document.activeElement?.blur?.());
      await page.mouse.move(5, 5);
      await page.waitForTimeout(250);

      const rVisual = await captureDialog(page, dlg, output, { scale, keepPng });

      // Switch to built-in save-final and capture Visual tab (fb-process-editor-save.webp) and synchronized Code tab (fb-process-editor-code.webp)
      const saveTab = dlg.locator('a:visible, button:visible').filter({ hasText: /^save-final$/i }).first();
      if (await saveTab.count()) {
        await saveTab.click();
        await waitForAjax(page, 450);

        // Code tab of save-final (all 9 lines fit cleanly without scrolling)
        const codeTab = dlg.locator('.fr-process-mode-tab button:visible, .fr-process-mode-tab:visible').filter({ hasText: /^Code$/i }).first();
        await codeTab.click();
        await waitForAjax(page, 500);
        await page.evaluate(() => document.activeElement?.blur?.());
        await page.mouse.move(5, 5);
        await page.waitForTimeout(200);
        await captureDialog(page, dlg, 'form-builder/images/fb-process-editor-code.webp', { scale, keepPng });

        // Visual tab of save-final
        const visualTab2 = dlg.locator('.fr-process-mode-tab button:visible, .fr-process-mode-tab:visible').filter({ hasText: /^Visual$/i }).first();
        await visualTab2.click();
        await waitForAjax(page, 500);
        await page.evaluate(() => document.activeElement?.blur?.());
        await page.mouse.move(5, 5);
        await page.waitForTimeout(200);
        await captureDialog(page, dlg, 'form-builder/images/fb-process-editor-save.webp', { scale, keepPng });
      }

      return rVisual;
    },
  },
  {
    id: 'fb-action-editor',
    group: 'form-builder',
    output: 'form-builder/images/fb-action-editor.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, SERVICES_FB, { scheme: 'light', extraWaitMs: 1200 });
      const advTab = page
        .locator('.fb-toolbox [role="tab"], .fb-toolbox .nav-tabs a, .fb-toolbox .nav-tabs button')
        .filter({ hasText: /^Advanced$/i })
        .first();
      await advTab.click();
      await waitForAjax(page, 400);
      // Supports both post-#8229 Actions dialog button and inline action items
      const actionsDlgBtn = page.locator('.fb-toolbox button:visible').filter({ hasText: /^Actions/i }).first();
      if (await actionsDlgBtn.count()) {
        await actionsDlgBtn.click();
        await waitForAjax(page, 500);
        const editBtn = page.locator('dialog[open]').last().locator('button').filter({ hasText: /Edit|init-states-catalog/i }).first();
        if (await editBtn.count()) {
          await editBtn.click();
          await waitForAjax(page, 600);
        }
      } else {
        const inlineAction = page.locator('.fb-toolbox button:visible').filter({ hasText: /init-states-catalog|populate-regional-cities/i }).first();
        await inlineAction.click();
        await waitForAjax(page, 700);
      }
      const activeDlg = page.locator('dialog[open]').last();
      return captureDialog(page, activeDlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-http-service-editor',
    group: 'form-builder',
    output: 'form-builder/images/fb-http-service-editor.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, SERVICES_FB, { scheme: 'light', extraWaitMs: 1200 });
      const advTab = page
        .locator('.fb-toolbox [role="tab"], .fb-toolbox .nav-tabs a, .fb-toolbox .nav-tabs button')
        .filter({ hasText: /^Advanced$/i })
        .first();
      await advTab.click();
      await waitForAjax(page, 400);
      const svcDlgBtn = page.locator('.fb-toolbox button:visible').filter({ hasText: /HTTP Services/i }).first();
      if (await svcDlgBtn.count()) {
        await svcDlgBtn.click();
        await waitForAjax(page, 500);
        const editBtn = page.locator('dialog[open]').last().locator('button').filter({ hasText: /Edit|fetch-states-catalog/i }).first();
        if (await editBtn.count()) {
          await editBtn.click();
          await waitForAjax(page, 600);
        }
      } else {
        const inlineSvc = page.locator('.fb-toolbox button:visible').filter({ hasText: /fetch-states-catalog|load-cities/i }).first();
        await inlineSvc.click();
        await waitForAjax(page, 700);
      }
      const dlg = page.locator('dialog[open]').last();
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-control-settings-formulas',
    group: 'form-builder',
    output: 'form-builder/images/fb-control-settings-formulas.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, EXPENSE_FB, { scheme: 'light', extraWaitMs: 1200 });
      // Click a formula badge if present, else hover first control and open Control Settings
      const badge = page.locator('.fb-cell-badge, .fb-formula-badge, [class*="formula-badge"]').first();
      if (await badge.count()) {
        await badge.click();
        await waitForAjax(page, 600);
      } else {
        const cell = page.locator('.fb-main-inner .fr-grid-td:has(.xforms-control)').first();
        await cell.hover();
        await waitForAjax(page, 300);
        const gear = page.locator('.fb-control-edit-details, [title*="Control Settings" i], [aria-label*="Control Settings" i]').first();
        await gear.click();
        await waitForAjax(page, 600);
        const formulasTab = page.locator('dialog[open] [role="tab"], dialog[open] .nav-tabs a, dialog[open] .nav-tabs button').filter({ hasText: /Formulas/i }).first();
        if (await formulasTab.count()) {
          await formulasTab.click();
          await waitForAjax(page, 500);
        }
      }
      const dlg = page.locator('dialog[open]').last();
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-edit-choices-2026',
    group: 'form-builder',
    output: 'form-builder/images/fb-edit-choices-2026.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, SELECTION_FB, { scheme: 'light', extraWaitMs: 1200 });
      const selectCell = page.locator('.fb-main-inner .fr-grid-td:has(.xforms-select1, .xforms-select, .xbl-fr-dropdown-select1)').first();
      await selectCell.hover();
      await waitForAjax(page, 300);
      const editItemsBtn = page.locator('.fb-control-edit-items, [title*="Edit Choices" i], [aria-label*="Edit Choices" i]').first();
      await editItemsBtn.click();
      await waitForAjax(page, 600);
      const dlg = page.locator('dialog[open]').last();
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-web-test-responsive',
    group: 'form-builder',
    output: 'form-builder/images/fb-web-test-responsive.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, EXPENSE_FB, { scheme: 'light', extraWaitMs: 1200 });
      const testBtn = page.locator('.fr-buttons button').filter({ hasText: /\bTest\b/i }).first();
      await testBtn.click();
      await waitForAjax(page, 1400);
      // If a drop-up menu opened, click the Web Test / Test menu item
      const testMenuItem = page.locator('.dropdown-menu.show a, .dropdown-menu.show button').filter({ hasText: /^Test$/i }).first();
      if (await testMenuItem.count()) {
        await testMenuItem.click();
        await waitForAjax(page, 1400);
      }
      // Switch to Tablet preset if preview toolbar exists inside Test dialog
      const tabletBtn = page.locator('dialog[open] button, .fb-test-dialog button').filter({ hasText: /Tablet/i }).first();
      if (await tabletBtn.count()) {
        await tabletBtn.click();
        await waitForAjax(page, 600);
      }
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'fb-keyboard-shortcuts-2026',
    group: 'form-builder',
    output: 'form-builder/images/fb-keyboard-shortcuts-2026.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, EXPENSE_FB, { scheme: 'light', extraWaitMs: 1000 });
      await openAdvancedButton(page, /Keyboard Shortcuts/i);
      const dlg = page.locator('dialog[open]').last();
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-summary-2026',
    group: 'form-builder',
    output: 'form-builder/images/fb-summary-2026.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon/builder/summary', { scheme: 'light', extraWaitMs: 800 });
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'fb-ai-assistant',
    group: 'form-builder',
    output: 'form-builder/images/fb-ai-assistant.webp',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      if (context) {
        await context.setExtraHTTPHeaders({
          'Orbeon-Username': 'alice',
          'Orbeon-Roles': 'orbeon-admin,orbeon-user',
        });
      }
      let postTurn = 0;
      await page.route('**/fr/service/builder/ai/chat**', async (route) => {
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
                        id: 'call_fb_structure',
                        type: 'function',
                        function: {
                          name: 'form_get_structure',
                          arguments: '{}',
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
                        id: 'call_fb_insert_control',
                        type: 'function',
                        function: {
                          name: 'control_insert',
                          arguments: JSON.stringify({
                            grid_name: 'trip-header-grid',
                            control_details: {
                              name: 'cost-center-code',
                              label: { values: { en: 'Cost Center Code' } },
                              required: true,
                              elementName: {
                                uri: 'http://www.w3.org/2002/xforms',
                                localName: 'input',
                              },
                            },
                          }),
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
                      'I inspected the form structure and added a required **Cost Center Code** (`cost-center-code`) text field to the **Employee & Trip Details** section (`trip-header-grid`).\n\n' +
                      'Let me know if you would also like to add a hint, a validation formula, or translations for the other form languages.',
                  },
                },
              ],
            }),
          });
        }
      });

      await gotoOrbeon(page, baseUrl, EXPENSE_FB, { scheme: 'light', extraWaitMs: 1400 });
      await page.addStyleTag({ content: '.fr-xforms-inspector, .xbl-fr-xforms-inspector { display: none !important; }' });

      // Open the Form Builder AI Assistant drawer from the right tool rail
      const toggleBtn = page.locator('button.fb-ai-chat-toggle').first();
      await toggleBtn.waitFor({ state: 'visible', timeout: 15000 });
      await toggleBtn.click();

      const chatInput = page.locator('aside.fb-ai-chat-drawer deep-chat #text-input');
      await chatInput.waitFor({ state: 'visible', timeout: 20000 });
      await page.waitForTimeout(500);

      await chatInput.click();
      await page.keyboard.type(
        'Add a required "Cost Center Code" text field to the Employee & Trip Details section.',
        { delay: 2 }
      );
      await page.keyboard.press('Enter');

      await page.locator('aside.fb-ai-chat-drawer deep-chat').getByText(/Tools used:/i).waitFor({
        state: 'visible',
        timeout: 20000,
      });
      await waitForAjax(page, 1000);
      await page.evaluate(() => document.activeElement?.blur?.());
      await page.mouse.move(5, 5);
      await page.waitForTimeout(300);

      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'fb-cell-alignment',
    group: 'form-builder',
    output: 'form-builder/images/fb-cell-alignment.webp',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      if (context) {
        await context.setExtraHTTPHeaders({
          'Orbeon-Username': 'alice',
          'Orbeon-Roles': 'orbeon-admin,orbeon-user',
        });
      }
      const xml = fs.readFileSync(CELL_ALIGNMENT_FIXTURE, 'utf8');
      await gotoOrbeon(page, baseUrl, EXPENSE_FB, {
        scheme: 'light',
        viewport: { width: 1440, height: 900 },
        extraWaitMs: 1200,
      });
      await page.addStyleTag({ content: '.fr-xforms-inspector, .xbl-fr-xforms-inspector { display: none !important; }' });

      // Load our clean Billing & Invoice Details fixture via Edit Source
      await openAdvancedButton(page, /Edit Source/i);
      const srcDlg = page.locator('dialog[open]').last();
      await page.waitForTimeout(400);
      await srcDlg.evaluate((el, content) => {
        const cmEl = el.querySelector('.CodeMirror');
        if (cmEl && cmEl.CodeMirror) {
          const cm = cmEl.CodeMirror;
          const lastLine = cm.lastLine();
          const lastCh = cm.getLine(lastLine).length;
          cm.replaceRange(content, { line: 0, ch: 0 }, { line: lastLine, ch: lastCh }, '+input');
          cm.getInputField().blur();
        }
      }, xml);
      await waitForAjax(page, 500);
      await srcDlg.locator('button:visible').filter({ hasText: /^Apply$/i }).last().click();
      await waitForAjax(page, 1200);

      // Select and hover the "Verify Address" button cell (bottom-right aligned) so cell alignment icons show clearly
      const verifyCell = page.locator('.fb-main-inner .fr-grid-td:has(button:has-text("Verify Address"))').first();
      await verifyCell.waitFor({ state: 'visible', timeout: 15000 });
      await verifyCell.click();
      await waitForAjax(page, 400);
      await verifyCell.hover();
      await page.waitForTimeout(350);

      // Hide the partially out-of-frame top-left section editor pill while keeping row and cell alignment toolbars crisp
      await page.addStyleTag({
        content: '.fb-section-editor-left, .fb-section-editor { display: none !important; }',
      });
      await page.waitForTimeout(150);

      const sectionEl = page.locator('.fb-main-inner .xbl-fr-section').first();
      const fbRes = await captureElement(page, sectionEl, output, {
        paddingTop: 14,
        paddingBottom: 14,
        paddingLeft: 34,
        paddingRight: 34,
        scale,
        keepPng,
      });

      // Also capture the live rendered Form Runner view via Test
      const testBtn = page.locator('.fr-buttons button:visible').filter({ hasText: /\bTest\b/i }).first();
      await testBtn.click();
      await waitForAjax(page, 1200);
      const testMenuItem = page.locator('.dropdown-menu.show a, .dropdown-menu.show button').filter({ hasText: /^Test$/i }).first();
      if (await testMenuItem.count()) {
        await testMenuItem.click();
        await waitForAjax(page, 1200);
      }
      const testDlg = page.locator('dialog[open]').last();
      const frame = testDlg.frameLocator('iframe').first();
      const frSection = frame.locator('.xbl-fr-section').first();
      await frSection.waitFor({ state: 'visible', timeout: 15000 });
      await page.waitForTimeout(500);
      await frame.locator('body').evaluate(() => {
        document.activeElement?.blur?.();
        const style = document.createElement('style');
        style.textContent =
          '.fr-xforms-inspector, .xbl-fr-xforms-inspector, .fr-console-server, .xbl-fr-console-server, .fr-buttons, .fr-orbeon-version, [class*="inspector"] { display: none !important; }';
        document.head.appendChild(style);
        // Hide any inspector/console nodes rendered below the form body
        for (const el of document.querySelectorAll('.fr-view ~ *, .fr-body ~ *')) {
          el.style.display = 'none';
        }
      });
      await page.waitForTimeout(250);
      await captureElement(page, frSection, 'form-builder/images/fb-cell-alignment-preview.webp', {
        padding: 10,
        scale,
        keepPng,
      });

      return fbRes;
    },
  },
  {
    id: 'fb-outline-view',
    group: 'form-builder',
    output: 'form-builder/images/fb-outline-view.webp',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      if (context) {
        await context.setExtraHTTPHeaders({
          'Orbeon-Username': 'alice',
          'Orbeon-Roles': 'orbeon-admin,orbeon-user',
        });
      }
      await gotoOrbeon(page, baseUrl, BUILDING_PERMIT_FB, {
        scheme: 'light',
        viewport: { width: 1440, height: 900 },
        extraWaitMs: 1400,
      });
      await page.addStyleTag({ content: '.fr-xforms-inspector, .xbl-fr-xforms-inspector { display: none !important; }' });

      // Ensure the Outline panel is open
      const outlinePanel = page.locator('.fb-outline').first();
      if (await outlinePanel.evaluate((el) => el.classList.contains('fb-outline-hidden'))) {
        await page.locator('.fb-toggle-outline-button button, .fb-toggle-outline-button').first().click();
        await waitForAjax(page, 500);
      }

      // Click a control inside a nested section/grid so active section + grid highlight shows clearly
      const firstCell = page.locator('.fb-main-inner .fr-grid-td:has(.xforms-control)').first();
      if (await firstCell.count()) {
        await firstCell.click();
        await waitForAjax(page, 500);
      }

      await page.mouse.move(5, 5);
      await page.waitForTimeout(250);

      // Capture the right side of the workspace: canvas + Outline panel + right tool rail
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'fb-separate-label-controls',
    group: 'form-builder',
    output: 'form-builder/images/fb-separate-label-cell.webp',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      if (context) {
        await context.setExtraHTTPHeaders({
          'Orbeon-Username': 'alice',
          'Orbeon-Roles': 'orbeon-admin,orbeon-user',
        });
      }
      const xml = fs.readFileSync(CELL_ALIGNMENT_FIXTURE, 'utf8');
      await gotoOrbeon(page, baseUrl, EXPENSE_FB, {
        scheme: 'light',
        viewport: { width: 1440, height: 900 },
        extraWaitMs: 1200,
      });
      await page.addStyleTag({ content: '.fr-xforms-inspector, .xbl-fr-xforms-inspector { display: none !important; }' });

      // Load our Billing & Invoice Details fixture (which has separate horizontal labels)
      await openAdvancedButton(page, /Edit Source/i);
      const srcDlg = page.locator('dialog[open]').last();
      await page.waitForTimeout(400);
      await srcDlg.evaluate((el, content) => {
        const cmEl = el.querySelector('.CodeMirror');
        if (cmEl && cmEl.CodeMirror) {
          const cm = cmEl.CodeMirror;
          const lastLine = cm.lastLine();
          const lastCh = cm.getLine(lastLine).length;
          cm.replaceRange(content, { line: 0, ch: 0 }, { line: lastLine, ch: lastCh }, '+input');
          cm.getInputField().blur();
        }
      }, xml);
      await waitForAjax(page, 500);
      await srcDlg.locator('button:visible').filter({ hasText: /^Apply$/i }).last().click();
      await waitForAjax(page, 1200);

      // Select and hover the separate "Company Name" label cell (away from label text so inline editor doesn't open)
      const labelCell = page.locator('.fb-main-inner .fr-grid-td:has(label:has-text("Company Name"))').first();
      await labelCell.waitFor({ state: 'visible', timeout: 15000 });
      await labelCell.click({ position: { x: 14, y: 12 } });
      await waitForAjax(page, 400);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(200);
      await labelCell.hover({ position: { x: 14, y: 12 }, force: true });
      await page.waitForTimeout(350);

      await page.addStyleTag({
        content: '.fb-section-editor-left, .fb-section-editor { display: none !important; }',
      });
      await page.waitForTimeout(150);

      const sectionEl = page.locator('.fb-main-inner .xbl-fr-section').first();
      const rCell = await captureElement(page, sectionEl, output, {
        paddingTop: 14,
        paddingBottom: 14,
        paddingLeft: 66,
        paddingRight: 24,
        scale,
        keepPng,
      });

      // Now open Grid Settings to capture the "Control labels" segmented control
      const gridSettingsBtn = page.locator('.fb-section-grid-editor .fb-container-edit-details').first();
      // Hover the grid first so the grid overlay toolbar is positioned on the grid
      const firstRowCell = page.locator('.fb-main-inner .fr-grid-td').first();
      await firstRowCell.hover();
      await page.waitForTimeout(250);
      await gridSettingsBtn.click({ force: true });
      await waitForAjax(page, 700);

      const gridDlg = page.locator('dialog[open]').last();
      await gridDlg.waitFor({ state: 'visible', timeout: 10000 });
      await page.evaluate(() => document.activeElement?.blur?.());
      await page.mouse.move(5, 5);
      await page.waitForTimeout(250);
      await captureDialog(page, gridDlg, 'form-builder/images/fb-grid-settings-control-labels.webp', { scale, keepPng });

      return rCell;
    },
  },
  {
    id: 'fb-dropdown-suggest-existing',
    group: 'form-builder',
    output: 'form-runner/component/images/xbl-dropdown-suggest-existing.webp',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      if (context) {
        await context.setExtraHTTPHeaders({
          'Orbeon-Username': 'alice',
          'Orbeon-Roles': 'orbeon-admin,orbeon-user',
        });
      }
      await gotoOrbeon(page, baseUrl, SELECTION_FB, {
        scheme: 'light',
        viewport: { width: 1440, height: 960 },
        extraWaitMs: 1300,
      });
      await page.addStyleTag({ content: '.fr-xforms-inspector, .xbl-fr-xforms-inspector { display: none !important; }' });

      const seriesCell = page.locator('.fb-main-inner .fr-grid-td:has([id$="series-tag-control"])').first();
      await seriesCell.waitFor({ state: 'visible', timeout: 15000 });
      await seriesCell.scrollIntoViewIfNeeded();
      await seriesCell.hover();
      await waitForAjax(page, 350);

      const editItemsBtn = page.locator('.fb-control-edit-items:visible').first();
      await editItemsBtn.click();
      await waitForAjax(page, 700);

      const dlg = page.locator('dialog[open]').last();
      await dlg.waitFor({ state: 'visible', timeout: 10000 });
      await page.evaluate(() => document.activeElement?.blur?.());
      await page.mouse.move(5, 5);
      await page.waitForTimeout(250);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-formula-editor',
    group: 'form-builder',
    output: 'form-builder/images/fb-formula-editor.webp',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      if (context) {
        await context.setExtraHTTPHeaders({
          'Orbeon-Username': 'alice',
          'Orbeon-Roles': 'orbeon-admin,orbeon-user',
        });
      }
      await gotoOrbeon(page, baseUrl, EXPENSE_FB, {
        scheme: 'light',
        viewport: { width: 1440, height: 960 },
        extraWaitMs: 1200,
      });

      const targetCell = page.locator('.fb-main-inner .fr-grid-td:has([id$="net-reimbursable-control"])').first();
      await targetCell.waitFor({ state: 'visible', timeout: 15000 });
      await targetCell.scrollIntoViewIfNeeded();
      await targetCell.hover();
      await waitForAjax(page, 350);

      await page.locator('.fb-control-edit-details:visible').first().click();
      await waitForAjax(page, 700);

      const dlg = page.locator('dialog[open]').last();
      await dlg.waitFor({ state: 'visible', timeout: 10000 });
      const formulasTab = dlg.locator('.nav-tabs a, .nav-tabs button').filter({ hasText: /^Formulas$/i }).first();
      await formulasTab.click();
      await waitForAjax(page, 500);

      const calc = dlg.locator('[id*="fb-calculate-control"]').first();
      const ta = calc.locator('textarea').first();
      await ta.click();
      await ta.fill('max((\n  0.0,\n  $total-expenses - $corporate-card-total\n    - ');
      await page.keyboard.type('$ca', { delay: 60 });
      await calc.locator('text-expander ul').waitFor({ state: 'visible', timeout: 10000 });
      await page.waitForTimeout(300);

      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-section-focus',
    group: 'form-builder',
    output: 'form-builder/images/fb-section-focus.webp',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      if (context) {
        await context.setExtraHTTPHeaders({
          'Orbeon-Username': 'alice',
          'Orbeon-Roles': 'orbeon-admin,orbeon-user',
        });
      }
      await gotoOrbeon(page, baseUrl, BUILDING_PERMIT_FB, {
        scheme: 'light',
        viewport: { width: 1440, height: 900 },
        extraWaitMs: 1400,
      });
      await page.addStyleTag({ content: '.fr-xforms-inspector, .xbl-fr-xforms-inspector { display: none !important; }' });

      // Ensure the Outline panel is open so the full form hierarchy contrasts with the isolated focused section
      const outlinePanel = page.locator('.fb-outline').first();
      if (await outlinePanel.evaluate((el) => el.classList.contains('fb-outline-hidden'))) {
        await page.locator('.fb-toggle-outline-button button, .fb-toggle-outline-button').first().click();
        await waitForAjax(page, 500);
      }

      // Hover the "Project contact" section header and click its "Focus on Section" (crosshairs) icon
      const projectContactTitle = page
        .locator('.fb-main-inner .xbl-fr-section .fr-section-title')
        .filter({ hasText: /^Project contact$/i })
        .first();
      await projectContactTitle.scrollIntoViewIfNeeded();
      await projectContactTitle.hover({ force: true });
      await page.waitForTimeout(350);

      const focusBtn = page.locator('.fb-section-grid-editor .fb-container-focus:visible').first();
      await focusBtn.waitFor({ state: 'visible', timeout: 10000 });
      await focusBtn.click();
      await waitForAjax(page, 700);

      // Verify the focus banner is visible
      await page.locator('.fb-section-focus-banner:not(.xforms-hidden)').waitFor({ state: 'visible', timeout: 10000 });
      await page.mouse.move(5, 5);
      await page.waitForTimeout(250);

      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'fb-pull-new-form-published',
    group: 'form-builder',
    output: 'form-builder/images/fb-pull-new-form-published.webp',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      if (context) {
        await context.setExtraHTTPHeaders({
          'Orbeon-Username': 'alice',
          'Orbeon-Roles': 'orbeon-admin,orbeon-user',
        });
      }
      await gotoOrbeon(page, baseUrl, '/fr/orbeon/builder/new', {
        scheme: 'light',
        viewport: { width: 1440, height: 960 },
        extraWaitMs: 1200,
      });
      await page.addStyleTag({ content: '.fr-xforms-inspector, .xbl-fr-xforms-inspector { display: none !important; }' });

      const dlg = page.locator('dialog.fb-dialog-form-settings[open]').first();
      await dlg.waitFor({ state: 'visible', timeout: 15000 });
      await dlg.locator('.fb-new-source-switch-bar label').filter({ hasText: /^Published Forms$/i }).first().click();
      await waitForAjax(page, 1200);

      // Select a clean recognizable published demo form card so the version bar is visible
      const card = dlg.locator('.fb-new-source-panel:visible .fb-template-card:visible').first();
      await card.waitFor({ state: 'visible', timeout: 15000 });
      await card.click();
      await waitForAjax(page, 500);

      await page.evaluate(() => document.activeElement?.blur?.());
      await page.mouse.move(5, 5);
      await page.waitForTimeout(250);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-pull-summary-dialog',
    group: 'form-builder',
    output: 'form-builder/images/fb-pull-summary-dialog.webp',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      if (context) {
        await context.setExtraHTTPHeaders({
          'Orbeon-Username': 'alice',
          'Orbeon-Roles': 'orbeon-admin,orbeon-user',
        });
      }
      await gotoOrbeon(page, baseUrl, '/fr/orbeon/builder/summary', {
        scheme: 'light',
        viewport: { width: 1440, height: 960 },
        extraWaitMs: 1000,
      });
      await page.addStyleTag({ content: '.fr-xforms-inspector, .xbl-fr-xforms-inspector { display: none !important; }' });

      // Select the first published row in the Summary list so Pull Published… is enabled
      const firstRowCb = page.locator('tbody tr input[type="checkbox"]:visible').first();
      await firstRowCb.waitFor({ state: 'visible', timeout: 15000 });
      await firstRowCb.click();
      await waitForAjax(page, 600);

      const pullBtn = page.locator('.fr-buttons .fr-pull-published-button button:visible').first();
      await pullBtn.waitFor({ state: 'visible', timeout: 15000 });
      await pullBtn.click();
      await waitForAjax(page, 1200);

      const dlg = page.locator('dialog.fr-dialog-pull-published[open]').first();
      await dlg.waitFor({ state: 'visible', timeout: 15000 });
      await page.waitForTimeout(800);

      await page.evaluate(() => document.activeElement?.blur?.());
      await page.mouse.move(5, 5);
      await page.waitForTimeout(250);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-pull-detail-dialog',
    group: 'form-builder',
    output: 'form-builder/images/fb-pull-detail-dialog.webp',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      if (context) {
        await context.setExtraHTTPHeaders({
          'Orbeon-Username': 'alice',
          'Orbeon-Roles': 'orbeon-admin,orbeon-user',
        });
      }
      await gotoOrbeon(page, baseUrl, BUILDING_PERMIT_FB, {
        scheme: 'light',
        viewport: { width: 1440, height: 960 },
        extraWaitMs: 1200,
      });
      await page.addStyleTag({ content: '.fr-xforms-inspector, .xbl-fr-xforms-inspector { display: none !important; }' });

      // Insert a section (unsaved change) so the unsaved-changes overwrite warning is shown
      await page.locator('[id$="insert-new-section-trigger"] button:visible').first().click();
      await waitForAjax(page, 600);

      await openAdvancedButton(page, /Pull Published Version/i);
      const dlg = page.locator('dialog.fr-dialog-pull-published[open]').first();
      await dlg.waitFor({ state: 'visible', timeout: 15000 });
      await page.waitForTimeout(1000);

      await page.evaluate(() => document.activeElement?.blur?.());
      await page.mouse.move(5, 5);
      await page.waitForTimeout(250);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
];
