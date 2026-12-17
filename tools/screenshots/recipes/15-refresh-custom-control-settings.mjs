import {
  gotoOrbeon,
  captureElement,
  captureDialog,
  waitForAjax,
} from '../lib/capture.mjs';

const BOOKSHELF_FB = '/fr/orbeon/builder/edit/52c62a05a09601f37a121101468f9f98';
const EXPENSE_FB = '/fr/orbeon/builder/edit/9de81c414b44318ef24b08acc6554a75c8282013';
const CONTROLS_FB = '/fr/orbeon/builder/edit/417b8b4473f6db9e0f94b05ccb9208be';

async function blurAndClearHover(page) {
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.mouse.move(5, 5);
  await page.waitForTimeout(200);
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

async function insertControlAndOpenSettings(page, baseUrl, toolboxRegex) {
  await gotoOrbeon(page, baseUrl, EXPENSE_FB, {
    scheme: 'light',
    viewport: { width: 1440, height: 1100 },
    extraWaitMs: 900,
  });
  await closeAllDialogs(page);
  await page.locator('.fb-toolbox button:visible').filter({ hasText: /New Section/i }).first().click();
  await waitForAjax(page, 600);
  const btn = page.locator('.fb-toolbox button:visible').filter({ hasText: toolboxRegex }).first();
  await btn.scrollIntoViewIfNeeded();
  await btn.click();
  await waitForAjax(page, 700);
  const cell = page.locator('.fb-main-inner .fr-grid-td.fb-selected').first();
  await cell.scrollIntoViewIfNeeded();
  await cell.hover({ force: true });
  await page.waitForTimeout(250);
  await page.locator('.fb-control-edit-details:visible').first().click();
  await waitForAjax(page, 600);
  const dlg = page.locator('dialog[open]').last();
  await dlg.waitFor({ state: 'visible', timeout: 10000 });
  return dlg;
}

export const shots = [
  {
    id: 'custom-us-ssn-settings',
    group: 'refresh-custom-settings',
    output: 'form-runner/component/images/xbl-us-ssn-settings.webp',
    description: 'US Social Security Number (SSN) custom control settings (Field Value Visibility)',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await insertControlAndOpenSettings(page, baseUrl, /US Social Security Number|US SSN/i);
      const nameInp = dlg.locator('input[id*="control-name-input"]:visible').first();
      if (await nameInp.count()) {
        await nameInp.fill('ssn');
        await waitForAjax(page, 300);
      }
      // Configure Field Value Visibility matching us-ssn.md example (Editable: Allow user to reveal, Review: Partial, Auto PDF: Partial, PDF template: Visible)
      const selects = dlg.locator('[id*="custom-properties"] select:visible');
      const count = await selects.count();
      const desired = [/Allow user to reveal/i, /^Partial$/i, /^Partial$/i, /^Visible$/i];
      for (let i = 0; i < Math.min(count, desired.length); i++) {
        const opts = await selects.nth(i).locator('option').allTextContents();
        const match = opts.find((t) => desired[i].test(t.trim()));
        if (match) {
          await selects.nth(i).selectOption({ label: match });
          await waitForAjax(page, 200);
        }
      }
      await blurAndClearHover(page);
      const customProps = dlg.locator('[id*="custom-properties"]').first();
      const res = await captureElement(page, customProps, output, {
        paddingTop: 6,
        paddingRight: 10,
        paddingBottom: 10,
        paddingLeft: 10,
        scale,
        keepPng,
      });
      await closeAllDialogs(page);
      return res;
    },
  },
  {
    id: 'custom-content-filter-settings',
    group: 'refresh-custom-settings',
    output: 'form-runner/component/images/content-filter-form-builder.webp',
    description: 'Control Settings showing With Content Filter appearance on a Text Area control',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, BOOKSHELF_FB, {
        scheme: 'light',
        viewport: { width: 1440, height: 1100 },
        extraWaitMs: 900,
      });
      await closeAllDialogs(page);
      const cell = page.locator('.fb-main-inner .fr-grid-td:has([id*="review-control"])').first();
      await cell.scrollIntoViewIfNeeded();
      await cell.hover({ force: true });
      await page.waitForTimeout(250);
      await page.locator('.fb-control-edit-details:visible').first().click();
      await waitForAjax(page, 600);
      const dlg = page.locator('dialog[open]').last();
      await dlg.waitFor({ state: 'visible', timeout: 10000 });
      // Change Control To: Plain Text Area so Content Filter appearance appears
      const changeSel = dlg.locator('select:visible').first();
      if (await changeSel.count()) {
        await changeSel.selectOption({ label: 'Plain Text Area' });
        await waitForAjax(page, 500);
      }
      const cfLabel = dlg.locator('label:visible').filter({ hasText: /With Content Filter/i }).first();
      if (await cfLabel.count()) {
        await cfLabel.click();
        await waitForAjax(page, 400);
      }
      await blurAndClearHover(page);
      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },
  {
    id: 'custom-dynamic-dropdown-options',
    group: 'refresh-custom-settings',
    output: 'form-runner/component/images/xbl-dynamic-dropdown-auto-select.webp',
    description: 'Dynamic Dropdown Auto-select unique choice and Store label options in Edit Choices dialog',
    async run({ page, baseUrl, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, EXPENSE_FB, {
        scheme: 'light',
        viewport: { width: 1440, height: 1100 },
        extraWaitMs: 900,
      });
      await closeAllDialogs(page);
      await page.locator('.fb-toolbox button:visible').filter({ hasText: /New Section/i }).first().click();
      await waitForAjax(page, 600);
      const ddBtn = page.locator('.fb-toolbox button:visible').filter({ hasText: /Dynamic Dropdown/i }).first();
      await ddBtn.scrollIntoViewIfNeeded();
      await ddBtn.click();
      await waitForAjax(page, 700);
      const cell = page.locator('.fb-main-inner .fr-grid-td.fb-selected').first();
      await cell.hover({ force: true });
      await page.waitForTimeout(250);
      await page.locator('.fb-control-edit-items:visible').first().click();
      await waitForAjax(page, 700);
      const dlg = page.locator('dialog[open]').last();
      await dlg.waitFor({ state: 'visible', timeout: 10000 });
      const autoRow = dlg.locator('.fb-itemset-http-option, .fr-grid-td, div').filter({ hasText: /Auto-select unique choice/i }).last();
      const autoYes = autoRow.locator('label:visible').filter({ hasText: /^Yes$/i }).first();
      if (await autoYes.count()) {
        await autoYes.click();
        await waitForAjax(page, 300);
      }
      await blurAndClearHover(page);
      const r1 = await captureElement(page, autoRow, 'form-runner/component/images/xbl-dynamic-dropdown-auto-select.webp', {
        paddingTop: 2,
        paddingBottom: 6,
        paddingLeft: 10,
        paddingRight: 10,
        scale,
        keepPng,
      });

      const storeRow = dlg.locator('.fb-itemset-http-option, .fr-grid-td, div').filter({ hasText: /Store label/i }).last();
      const storeYes = storeRow.locator('label:visible').filter({ hasText: /^Yes$/i }).first();
      if (await storeYes.count()) {
        await storeYes.click();
        await waitForAjax(page, 300);
      }
      await blurAndClearHover(page);
      await captureElement(page, storeRow, 'form-runner/component/images/xbl-dynamic-dropdown-store-label.webp', {
        paddingTop: 2,
        paddingBottom: 6,
        paddingLeft: 10,
        paddingRight: 10,
        scale,
        keepPng,
      });
      await closeAllDialogs(page);
      return r1;
    },
  },
];
