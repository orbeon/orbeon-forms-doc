import { gotoOrbeon, capturePage, captureElement, captureUnion, captureDialog, waitForAjax } from '../lib/capture.mjs';

const EXPENSE_FB = '/fr/orbeon/builder/edit/9de81c414b44318ef24b08acc6554a75c8282013';
const PTA_REMITTANCE_FB = '/fr/orbeon/builder/edit/21f5689171e2204b75d8e54becf0c6fa9ce8ac85';
const FB_NEW = '/fr/orbeon/builder/new';
const FB_SUMMARY = '/fr/orbeon/builder/summary';

async function ensureExpenseFb(page, baseUrl) {
  if (!page.url().includes(EXPENSE_FB) || !page.url().includes('fr-color-scheme=light')) {
    await gotoOrbeon(page, baseUrl, EXPENSE_FB, {
      scheme: 'light',
      viewport: { width: 1440, height: 900 },
      extraWaitMs: 1000,
    });
  }
  await closeAllDialogs(page);
}

async function closeAllDialogs(page) {
  for (let i = 0; i < 4; i++) {
    const dlg = page.locator('dialog[open]').last();
    if (!(await dlg.count())) break;
    const cancel = dlg.locator('button:visible').filter({ hasText: /^(Cancel|Close|No|OK)$/i }).last();
    if (await cancel.count()) {
      await cancel.click({ force: true });
    } else {
      await page.keyboard.press('Escape');
    }
    await waitForAjax(page, 400);
    if (await page.locator('dialog[open]').count()) {
      await page.keyboard.press('Escape');
      await waitForAjax(page, 300);
    }
  }
}

async function openToolboxTab(page, tabName) {
  const tab = page
    .locator('.fb-toolbox [role="tab"], .fb-toolbox .nav-tabs a, .fb-toolbox .nav-tabs button')
    .filter({ hasText: new RegExp(`^${tabName}$`, 'i') })
    .first();
  if (await tab.count()) {
    await tab.click();
    await waitForAjax(page, 300);
  }
}

async function openAdvancedDialog(page, buttonRegex) {
  await openToolboxTab(page, 'Advanced');
  const btn = page.locator('.fb-toolbox button:visible').filter({ hasText: buttonRegex }).first();
  await btn.click();
  await waitForAjax(page, 600);
  const dlg = page.locator('dialog[open]').last();
  await dlg.waitFor({ state: 'visible', timeout: 10000 });
  return dlg;
}

async function ensureFormSettingsTab(page, baseUrl, tabText) {
  let dlg = page.locator('dialog.fb-dialog-form-settings[open], dialog[id*="dialog-form-settings"][open]').last();
  if (!(await dlg.count())) {
    await ensureExpenseFb(page, baseUrl);
    dlg = await openAdvancedDialog(page, /Form Settings/i);
  }
  const navLink = dlg.locator('.nav a, .nav button').filter({ hasText: tabText }).first();
  await navLink.click();
  await waitForAjax(page, 350);
  return dlg;
}

async function ensureControlSettingsTab(page, baseUrl, tabText, { controlSelector = '.fb-main-inner .fr-grid-td:has(.xforms-input)' } = {}) {
  let dlg = page.locator('dialog[id*="dialog-control-settings"][open]').last();
  if (!(await dlg.count())) {
    await ensureExpenseFb(page, baseUrl);
    const cell = page.locator(controlSelector).first();
    await cell.scrollIntoViewIfNeeded();
    await cell.hover({ force: true });
    await page.waitForTimeout(200);
    await page.locator('.fb-control-edit-details:visible').first().click();
    await waitForAjax(page, 500);
    dlg = page.locator('dialog[open]').last();
  }
  const tab = dlg.locator('.nav-tabs a, .nav-tabs button, [role="tab"]').filter({ hasText: tabText }).first();
  if (await tab.count()) {
    await tab.click();
    await waitForAjax(page, 300);
  }
  return dlg;
}

export const shots = [
  // 1. New Form dialog & Summary page
  {
    id: 'fb-ref-new-form-dialog',
    group: 'refresh-form-builder-core',
    output: 'form-builder/images/fb-new-form-dialog.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, FB_NEW, { scheme: 'light', viewport: { width: 1440, height: 900 }, extraWaitMs: 700 });
      const dlg = page.locator('dialog[open]').last();
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-summary-page',
    group: 'refresh-form-builder-core',
    output: 'form-builder/images/fb-summary-page.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, FB_SUMMARY, { scheme: 'light', viewport: { width: 1440, height: 680 }, extraWaitMs: 800 });
      const showOpts = page.locator('button:visible').filter({ hasText: /Show Search Options/i }).first();
      if (await showOpts.count()) {
        await showOpts.click();
        await waitForAjax(page, 500);
      }
      const appInput = page.locator('.xforms-control:has(> label:text-is("Application Name")) input:visible').first();
      if (await appInput.count()) {
        await appInput.fill('orbeon-demos');
      }
      const formInput = page.locator('.xforms-control:has(> label:text-is("Form Name")) input:visible').first();
      if (await formInput.count()) {
        await formInput.fill('inv');
        await formInput.press('Enter');
        await waitForAjax(page, 600);
      }
      const searchBtn = page.locator('button:visible').filter({ hasText: /Search Forms/i }).first();
      if (await searchBtn.count()) {
        await searchBtn.click();
        await waitForAjax(page, 600);
      }
      await page.evaluate(() => document.activeElement?.blur?.());
      await page.waitForTimeout(150);
      return capturePage(page, output, { width: 1440, height: 620, fullPage: true, scale, keepPng });
    },
  },

  // 2. Top bar, Form Area, Bottom Buttons bar, Test drop-up, Toolbox Advanced, Edit toolbar
  {
    id: 'fb-ref-top-bar',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-expense',
    output: 'form-builder/images/fb-top-bar.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureExpenseFb(page, baseUrl);
      const nav = page.locator('.fb-navbar').first();
      return captureElement(page, nav, output, { padding: 0, scale, keepPng });
    },
  },
  {
    id: 'fb-ref-form-area',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-expense',
    output: 'form-builder/images/fb-form-area.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureExpenseFb(page, baseUrl);
      await openToolboxTab(page, 'Controls');
      // Select the first control cell so the orange Form Builder focus frame highlights it in the main form area
      const firstCell = page.locator('.fb-main-inner .fr-grid-td:has(.xforms-control)').first();
      if (await firstCell.count()) {
        await firstCell.click();
        await waitForAjax(page, 300);
      }
      return capturePage(page, output, { width: 1440, height: 960, scale, keepPng });
    },
  },
  {
    id: 'fb-ref-buttons-bar',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-expense',
    output: 'form-builder/images/fb-buttons-bar.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureExpenseFb(page, baseUrl);
      const bar = page.locator('.fr-buttons').first();
      return captureElement(page, bar, output, { padding: 4, scale, keepPng });
    },
  },
  {
    id: 'fb-ref-test-menu',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-expense',
    output: 'form-builder/images/fb-test-menu.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureExpenseFb(page, baseUrl);
      const testGroup = page.locator('.fr-buttons .btn-group:has(.fr-test-button), .fr-buttons .dropup:has(.fr-test-button)').first();
      const caret = testGroup.locator('button.dropdown-toggle').first();
      await caret.click();
      await page.waitForTimeout(300);
      const menu = testGroup.locator('.dropdown-menu').first();
      await menu.waitFor({ state: 'visible', timeout: 5000 });
      const res = await captureUnion(page, [testGroup, menu], output, { padding: 14, scale, keepPng });
      await page.keyboard.press('Escape');
      return res;
    },
  },
  {
    id: 'fb-ref-toolbox-advanced',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-expense',
    output: 'form-builder/images/fb-toolbox-advanced.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureExpenseFb(page, baseUrl);
      await openToolboxTab(page, 'Advanced');
      const origVp = page.viewportSize() || { width: 1440, height: 900 };
      try {
        // Expand viewport just enough so all Advanced tab items (including Keyboard Shortcuts) fit without scrolling
        const extraHeight = await page.evaluate(() => {
          const tb = document.querySelector('.fb-toolbox');
          if (!tb) return 0;
          let maxOverflow = 0;
          for (const el of tb.querySelectorAll('*')) {
            const style = getComputedStyle(el);
            if (/(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight) {
              maxOverflow = Math.max(maxOverflow, el.scrollHeight - el.clientHeight);
            }
          }
          return Math.ceil(maxOverflow);
        });
        if (extraHeight > 0) {
          await page.setViewportSize({ width: origVp.width, height: origVp.height + extraHeight + 8 });
          await page.waitForTimeout(200);
        }
        const tb = page.locator('.fb-toolbox').first();
        return await captureElement(page, tb, output, {
          paddingTop: 4,
          paddingLeft: 4,
          paddingRight: 1,
          paddingBottom: 4,
          scale,
          keepPng,
        });
      } finally {
        await page.setViewportSize(origVp);
      }
    },
  },
  {
    id: 'fb-ref-edit-toolbar',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-expense',
    output: 'form-builder/images/fb-cut-copy-paste-undo.webp',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      if (context) {
        await context.setExtraHTTPHeaders({
          'Orbeon-Username': 'alice',
          'Orbeon-Roles': 'orbeon-admin,orbeon-user',
        });
      }
      await ensureExpenseFb(page, baseUrl);
      await openToolboxTab(page, 'Controls');

      // Enable Paste, Undo, and Redo so all icons in the toolbar are active
      const firstCell = page.locator('.fb-main-inner .fr-grid-td:has(.xforms-control)').first();
      await firstCell.click({ position: { x: 14, y: 12 }, force: true });
      await waitForAjax(page, 300);

      const copyBtn = page.locator('button[title*="Copy"]:visible').first();
      if (await copyBtn.count()) {
        await copyBtn.click();
        await waitForAjax(page, 300);
      }

      const newSectionBtn = page.locator('.fb-toolbox button:visible').filter({ hasText: /New Section/i }).first();
      if (await newSectionBtn.count()) {
        await newSectionBtn.click();
        await waitForAjax(page, 500);
        await newSectionBtn.click();
        await waitForAjax(page, 500);
      }

      const undoBtn = page.locator('button[title*="Undo"]:visible').first();
      if (await undoBtn.count()) {
        await undoBtn.click();
        await waitForAjax(page, 500);
      }

      // Re-select a populated control so Cut/Copy/Paste remain active too
      await firstCell.scrollIntoViewIfNeeded();
      await firstCell.click({ position: { x: 14, y: 12 }, force: true });
      await waitForAjax(page, 300);
      await page.mouse.move(5, 5);
      await page.waitForTimeout(200);

      const cutBtn = page.locator('button[title*="Cut"]:visible').first();
      const toolbar = cutBtn.locator('xpath=ancestor::*[contains(@class,"fb-tools") or contains(@class,"fb-edit") or contains(@class,"btn-toolbar")][1]');
      const target = (await toolbar.count()) ? toolbar : cutBtn.locator('xpath=..');
      return captureElement(page, target, output, { padding: 3, scale, keepPng });
    },
  },

  // 3. Form Settings Dialog (all tabs, sharing the open Form Settings dialog!)
  {
    id: 'fb-ref-form-settings-general',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-form-settings',
    output: 'form-builder/images/fb-form-settings-general.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await ensureFormSettingsTab(page, baseUrl, /^General Settings$/i);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-form-settings-options',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-form-settings',
    output: 'form-builder/images/fb-form-settings-options.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await ensureFormSettingsTab(page, baseUrl, /^Form Options$/i);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-form-settings-time-window',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-form-settings',
    output: 'form-builder/images/fb-form-settings-time-window.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await ensureFormSettingsTab(page, baseUrl, /^Time Window$/i);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-form-settings-controls-number',
    group: 'refresh-form-builder-core',
    output: 'form-builder/images/fb-form-settings-controls-number.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await ensureFormSettingsTab(page, baseUrl, /^Control Settings$/i);
      const combo = dlg.locator('button, [role="combobox"]').filter({ hasText: /Choose a control/i }).first();
      await combo.click();
      await page.waitForTimeout(250);
      const search = dlg.locator('input[placeholder*="Search"]:visible, input[type="search"]:visible, input[type="text"]:visible').first();
      if (await search.count()) {
        await search.fill('fr:number');
        await page.waitForTimeout(250);
      }
      const opt = dlg.locator('button:visible, li:visible, [role="option"]:visible').filter({ hasText: /fr:number/i }).first();
      await opt.click();
      await waitForAjax(page, 300);
      await dlg.locator('button:visible').filter({ hasText: /Configure/i }).first().click();
      await waitForAjax(page, 500);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-form-settings-controls-date',
    group: 'refresh-form-builder-core',
    output: 'form-builder/images/fb-form-settings-controls-date.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await ensureFormSettingsTab(page, baseUrl, /^Control Settings$/i);
      const combo = dlg.locator('button, [role="combobox"]').filter({ hasText: /Choose a control/i }).first();
      await combo.click();
      await page.waitForTimeout(250);
      const search = dlg.locator('input[placeholder*="Search"]:visible, input[type="search"]:visible, input[type="text"]:visible').first();
      if (await search.count()) {
        await search.fill('Date');
        await page.waitForTimeout(250);
      }
      const opt = dlg.locator('button:visible, li:visible, [role="option"]:visible').filter({ hasText: /fr:date(?!-)|xf:date\b/i }).first();
      await opt.click();
      await waitForAjax(page, 300);
      await dlg.locator('button:visible').filter({ hasText: /Configure/i }).first().click();
      await waitForAjax(page, 500);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-form-settings-appearance',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-form-settings',
    output: 'form-builder/images/fb-form-settings-appearance.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await ensureFormSettingsTab(page, baseUrl, /^Appearance$/i);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-form-settings-wizard',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-form-settings',
    output: 'form-builder/images/fb-form-settings-wizard.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await ensureFormSettingsTab(page, baseUrl, /^Wizard$/i);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-form-settings-pdf',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-form-settings',
    output: 'form-builder/images/fb-form-settings-pdf.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await ensureFormSettingsTab(page, baseUrl, /^PDF$/i);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-form-settings-formulas',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-form-settings',
    output: 'form-builder/images/fb-form-settings-formulas.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await ensureFormSettingsTab(page, baseUrl, /^Formulas$/i);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-form-settings-summary',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-form-settings',
    output: 'form-builder/images/fb-form-settings-summary-page.webp',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      if (context) {
        await context.setExtraHTTPHeaders({
          'Orbeon-Username': 'alice',
          'Orbeon-Roles': 'orbeon-admin,orbeon-user',
        });
      }
      const dlg = await ensureFormSettingsTab(page, baseUrl, /^Summary Page$/i);
      await page.addStyleTag({ content: '.fr-xforms-inspector, .xbl-fr-xforms-inspector { display: none !important; }' });
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-form-settings-about',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-form-settings',
    output: 'form-builder/images/fb-form-settings-about.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await ensureFormSettingsTab(page, baseUrl, /^About this Form$/i);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },

  // 4. Control Settings Dialog (all tabs)
  {
    id: 'fb-ref-control-settings-basic',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-control-settings',
    output: 'form-builder/images/fb-control-settings-basic.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await ensureControlSettingsTab(page, baseUrl, /^Basic Settings$/i);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-control-settings-validations',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-control-settings',
    output: 'form-builder/images/fb-control-settings-validations.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await ensureControlSettingsTab(page, baseUrl, /^Validations and Alerts$/i);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-control-settings-formulas',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-control-settings',
    output: 'form-builder/images/fb-control-settings-formulas.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await ensureControlSettingsTab(page, baseUrl, /^Formulas$/i);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-control-settings-label-hint',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-control-settings',
    output: 'form-builder/images/fb-control-settings-label-hint.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await ensureControlSettingsTab(page, baseUrl, /^Label \/ Hint \/ Help$/i);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-control-settings-advanced',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-control-settings',
    output: 'form-builder/images/fb-control-settings-advanced.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await ensureControlSettingsTab(page, baseUrl, /^Advanced$/i);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-control-settings-number',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-expense',
    output: 'form-builder/images/fb-control-settings-number.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureExpenseFb(page, baseUrl);
      const numCell = page.locator('.fb-main-inner .fr-grid-td:has(.xbl-fr-number), .fb-main-inner .fr-grid-td:has(.xbl-fr-currency)').first();
      await numCell.scrollIntoViewIfNeeded();
      await numCell.hover({ force: true });
      await page.waitForTimeout(200);
      await page.locator('.fb-control-edit-details:visible').first().click();
      await waitForAjax(page, 500);
      const dlg = page.locator('dialog[open]').last();
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },

  // 5. Section Settings, Grid Settings & Repeated Content Settings
  {
    id: 'fb-ref-section-settings-basic',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-expense',
    output: 'form-builder/images/fb-section-settings-basic.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureExpenseFb(page, baseUrl);
      const sec = page.locator('.fb-main-inner .xbl-fr-section').first();
      await sec.scrollIntoViewIfNeeded();
      await sec.hover({ force: true, position: { x: 100, y: 20 } });
      await page.waitForTimeout(250);
      await page.locator('.fb-container-edit-details[title="Section Settings"]:visible').first().click();
      await waitForAjax(page, 500);
      const dlg = page.locator('dialog[open]').last();
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-section-settings-label',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-expense',
    output: 'form-builder/images/fb-section-settings-label.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureExpenseFb(page, baseUrl);
      const sec = page.locator('.fb-main-inner .xbl-fr-section').first();
      await sec.scrollIntoViewIfNeeded();
      await sec.hover({ force: true, position: { x: 100, y: 20 } });
      await page.waitForTimeout(250);
      await page.locator('.fb-container-edit-details[title="Section Settings"]:visible').first().click();
      await waitForAjax(page, 500);
      const dlg = page.locator('dialog[open]').last();
      const tab = dlg.locator('.nav-tabs a, .nav-tabs button, [role="tab"]').filter({ hasText: /Label|Help/i }).first();
      if (await tab.count()) {
        await tab.click();
        await waitForAjax(page, 300);
      }
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-grid-settings-basic',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-expense',
    output: 'form-builder/images/fb-grid-settings-basic.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureExpenseFb(page, baseUrl);
      const grid = page.locator('.fb-main-inner .xbl-fr-grid').nth(1);
      await grid.scrollIntoViewIfNeeded();
      await grid.hover({ force: true, position: { x: 100, y: 20 } });
      await page.waitForTimeout(250);
      await page.locator('.fb-container-edit-details[title="Grid Settings"]:visible').first().click();
      await waitForAjax(page, 500);
      const dlg = page.locator('dialog[open]').last();
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-repeat-settings',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-expense',
    output: 'form-builder/images/fb-repeat-settings.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureExpenseFb(page, baseUrl);
      const grid = page.locator('.fb-main-inner .xbl-fr-grid').nth(1);
      await grid.scrollIntoViewIfNeeded();
      await grid.hover({ force: true, position: { x: 100, y: 20 } });
      await page.waitForTimeout(250);
      await page.locator('.fb-container-edit-details[title="Grid Settings"]:visible').first().click();
      await waitForAjax(page, 500);
      const dlg = page.locator('dialog[open]').last();
      const tab = dlg.locator('.nav-tabs a, .nav-tabs button, [role="tab"]').filter({ hasText: /Repeated Content/i }).first();
      if (await tab.count()) {
        await tab.click();
        await waitForAjax(page, 300);
      }
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },

  // 6. Advanced Dialogs: Edit Source, Email Settings, Messages, Publish, Language
  {
    id: 'fb-ref-edit-source',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-expense',
    output: 'form-builder/images/fb-edit-source-dialog.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureExpenseFb(page, baseUrl);
      const dlg = await openAdvancedDialog(page, /Edit Source/i);
      // Open search bar and search for "employee-name" so match is highlighted
      const findBtn = dlg.locator('.fb-edit-source-find-button:visible, button[title*="Find"]:visible').first();
      if (await findBtn.count()) {
        await findBtn.click();
        await page.waitForTimeout(300);
      }
      const searchInput = dlg.locator('input[type="text"]:visible, input[type="search"]:visible, .CodeMirror-search-field:visible').first();
      if (await searchInput.count()) {
        await searchInput.fill('employee-name');
        await searchInput.press('Enter');
        await page.waitForTimeout(400);
      }
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-email-settings',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-expense',
    output: 'form-builder/images/fb-email-settings-dialog.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureExpenseFb(page, baseUrl);
      const dlg = await openAdvancedDialog(page, /Email Templates|Email Settings/i);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-messages',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-expense',
    output: 'form-builder/images/fb-messages-dialog.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureExpenseFb(page, baseUrl);
      const dlg = await openAdvancedDialog(page, /\bMessages\b/i);

      // Populate 3 representative rows (English built-in, English custom HTML, French built-in)
      const addRowBtn = dlg.locator('.fr-grid-add-row, .fr-repeat-add-row, button:has(.fa-plus)').first();

      // Row 1: English | save-success | The document was saved successfully.
      const row1Selects = dlg.locator('tr.fr-grid-tr, .fr-grid-body > .fr-grid-tr, .fr-grid-body').first();
      const allSelects1 = dlg.locator('select:visible');
      await allSelects1.nth(1).selectOption({ value: 'save-success' }).catch(async () => {
        await allSelects1.nth(1).selectOption({ label: 'save-success' });
      });
      await waitForAjax(page, 300);
      await dlg.locator('[id*="fr-resources-editor-value-input"] input:visible').first().fill('The document was saved successfully.');
      await waitForAjax(page, 250);

      // Add Row 2: English | custom-message (via 2026.1 searchable open-select1 combobox) | Use HTML checked
      await addRowBtn.click();
      await waitForAjax(page, 400);
      const row2Name = dlg.locator('.fr-resources-editor-name-select:has(.select2-selection, [role="combobox"])').last();
      await row2Name.locator('.select2-selection, button, [role="combobox"]').first().click();
      await page.waitForTimeout(250);
      const searchBox = page.locator('input.select2-search__field:visible, input[type="search"]:visible, input[placeholder*="Search"]:visible').first();
      await searchBox.fill('custom-message');
      await page.waitForTimeout(250);
      await searchBox.press('Enter');
      await waitForAjax(page, 350);
      // Check Use HTML on Row 2
      const htmlCheckboxes = dlg.locator('input[type="checkbox"]:visible');
      if ((await htmlCheckboxes.count()) >= 2) {
        await htmlCheckboxes.nth(1).check();
        await waitForAjax(page, 450);
      }
      // Fill HTML or text value on Row 2
      const richEditor = dlg.locator('.xbl-fr-tinymce [contenteditable="true"]:visible, .xbl-fr-tinymce .mce-content-body:visible, textarea:visible').first();
      if (await richEditor.count()) {
        await richEditor.evaluate((el) => {
          el.innerHTML = '<p><strong>Custom messages</strong> can be defined as well.</p>';
          el.dispatchEvent(new Event('input', { bubbles: true }));
        });
      } else {
        const valInputs = dlg.locator('[id*="fr-resources-editor-value-input"] input:visible');
        if ((await valInputs.count()) >= 2) {
          await valInputs.nth(1).fill('Custom messages can be defined as well.');
        }
      }
      await waitForAjax(page, 300);

      // Add Row 3: Français | save-success | Le document a été enregistré avec succès.
      await addRowBtn.click();
      await waitForAjax(page, 400);
      const allSelects3 = dlg.locator('select:visible');
      await allSelects3.nth(4).selectOption({ label: 'Français' }).catch(() => {});
      await waitForAjax(page, 250);
      await allSelects3.nth(5).selectOption({ value: 'save-success' }).catch(async () => {
        await allSelects3.nth(5).selectOption({ label: 'save-success' });
      });
      await waitForAjax(page, 300);
      await dlg.locator('[id*="fr-resources-editor-value-input"] input:visible').last().fill('Le document a été enregistré avec succès.');
      await page.evaluate(() => document.activeElement?.blur?.());
      await waitForAjax(page, 300);

      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-publish',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-expense',
    output: 'form-builder/images/fb-publish-dialog.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureExpenseFb(page, baseUrl);
      const pubBtn = page.locator('.fr-buttons button:visible').filter({ hasText: /\bPublish\b/i }).first();
      await pubBtn.click();
      await waitForAjax(page, 600);
      const dlg = page.locator('dialog[open]').last();
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-language-select',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-expense',
    output: 'form-builder/images/fb-language-select.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureExpenseFb(page, baseUrl);
      const toggle = page.locator('.fb-main-inner .navbar a.dropdown-toggle').first();
      await toggle.click();
      await page.waitForTimeout(300);
      const menu = page.locator('.fb-main-inner .navbar .dropdown-menu:visible').first();
      await menu.waitFor({ state: 'visible', timeout: 5000 });
      const res = await captureUnion(page, [toggle, menu], output, { padding: 14, scale, keepPng });
      await page.keyboard.press('Escape');
      return res;
    },
  },
  {
    id: 'fb-ref-language-add',
    group: 'refresh-form-builder-core',
    sessionKey: 'fb-refresh-expense',
    output: 'form-builder/images/fb-language-add-dialog.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureExpenseFb(page, baseUrl);
      const addBtn = page.locator('.fb-main-inner .navbar button:has(.fa-plus-circle), .fb-main-inner .navbar button:has(.fa-plus)').first();
      await addBtn.click();
      await waitForAjax(page, 500);
      const dlg = page.locator('dialog[open]').last();
      // Open the searchable language dropdown list inside the dialog
      const picker = dlg.locator('.select2-selection, [role="combobox"], button:has-text("Please select")').first();
      if (await picker.count()) {
        await picker.click();
        await page.waitForTimeout(350);
      }
      // Ensure the dialog contains the open dropdown cleanly without clipping
      await page.evaluate(() => {
        const d = [...document.querySelectorAll('dialog[open]')].pop();
        if (d) {
          d.style.minHeight = '410px';
          d.style.overflow = 'visible';
        }
      });
      await page.waitForTimeout(200);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-inspect-formulas',
    group: 'refresh-form-builder-core',
    output: 'form-builder/images/fb-inspect-formulas-dialog.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, PTA_REMITTANCE_FB, {
        scheme: 'light',
        viewport: { width: 1440, height: 1050 },
        extraWaitMs: 900,
      });
      const testGroup = page.locator('.fr-buttons .btn-group:has(.fr-test-button), .fr-buttons .dropup:has(.fr-test-button)').first();
      await testGroup.locator('button.dropdown-toggle').first().click();
      await page.waitForTimeout(300);
      await testGroup.locator('.dropdown-menu button, .dropdown-menu a').filter({ hasText: /Inspect Formulas/i }).first().click();
      await waitForAjax(page, 1000);

      const dlg = page.locator('dialog[open]').last();
      const ifr = dlg.locator('iframe').first();
      await ifr.waitFor({ state: 'visible', timeout: 10000 });
      const frame = await ifr.contentFrame();

      // Switch Formula Type to Calculated Value, select "member-dues" row, and enable "Show related rows only"
      await frame.locator('select').first().selectOption({ label: 'Calculated Value' });
      await waitForAjax(page, 500);
      const memberDuesCell = frame.getByText('member-dues', { exact: true }).first();
      await memberDuesCell.click();
      await waitForAjax(page, 500);
      const relatedCb = frame.locator('input[type="checkbox"]').first();
      if (!(await relatedCb.isChecked())) {
        await relatedCb.check();
        await waitForAjax(page, 500);
      }

      // Expand dialog & iframe cleanly so all 4 related rows sit completely above the bottom buttons & Console bar
      await page.setViewportSize({ width: 1440, height: 1300 });
      await page.evaluate(() => {
        const d = [...document.querySelectorAll('dialog[open]')].pop();
        if (d) {
          d.style.maxHeight = 'none';
          const f = d.querySelector('iframe');
          if (f) f.style.height = '1120px';
        }
      });
      await page.waitForTimeout(300);
      const section = frame.locator('.xbl-fr-section').first();
      await section.waitFor({ state: 'visible', timeout: 10000 });
      const box = await section.boundingBox();
      await page.evaluate(({ x, y, width, height }) => {
        let m = document.getElementById('__orbeon_doc_shot_rect__');
        if (!m) {
          m = document.createElement('div');
          m.id = '__orbeon_doc_shot_rect__';
          document.body.appendChild(m);
        }
        Object.assign(m.style, {
          position: 'fixed',
          left: `${x}px`,
          top: `${y}px`,
          width: `${width}px`,
          height: `${height}px`,
          pointerEvents: 'none',
          background: 'transparent',
          zIndex: '2147483647',
        });
      }, { x: box.x, y: box.y, width: box.width, height: box.height });
      return captureElement(page, '#__orbeon_doc_shot_rect__', output, { padding: 12, scale, keepPng });
    },
  },
];
