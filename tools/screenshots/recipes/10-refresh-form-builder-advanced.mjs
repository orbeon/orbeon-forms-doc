import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { gotoOrbeon, captureElement, captureDialog, waitForAjax, TMP_DIR, DOC_ROOT } from '../lib/capture.mjs';

const EXPENSE_FB = '/fr/orbeon/builder/edit/9de81c414b44318ef24b08acc6554a75c8282013';
const SERVICES_FB = '/fr/orbeon/builder/edit/bf27fe61cf153db2c9fd41d57fdd66aed527d7b7';
const REPEATS_FB = '/fr/orbeon/builder/edit/106afc7ecef01f23b1a7a8da5d4d252585fa6701';
const W9_FB = '/fr/orbeon/builder/edit/b9d842b71560cf9278422f88a32bfaf7419a7b01';
const PTA_FB = '/fr/orbeon/builder/edit/21f5689171e2204b75d8e54becf0c6fa9ce8ac85';
const CONTROLS_FB = '/fr/orbeon/builder/edit/417b8b4473f6db9e0f94b05ccb9208be';
const POSTPROCESS_PY = path.resolve(DOC_ROOT, 'tools/screenshots/lib/postprocess.py');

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

async function openFbForm(page, baseUrl, relPath, { height = 950, forceReload = false } = {}) {
  if (forceReload || !page.url().includes(relPath) || !page.url().includes('fr-color-scheme=light')) {
    await gotoOrbeon(page, baseUrl, relPath, {
      scheme: 'light',
      viewport: { width: 1440, height },
      extraWaitMs: 900,
    });
  } else {
    const vp = page.viewportSize();
    if (!vp || vp.height !== height) {
      await page.setViewportSize({ width: 1440, height });
    }
  }
  await closeAllDialogs(page);
}

async function openToolboxTab(page, tabName) {
  const tab = page
    .locator('.fb-toolbox .nav-tabs a, .fb-toolbox .nav-tabs button, .fb-toolbox [role="tab"]')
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

async function openTestMenuAndClick(page, itemRegex) {
  if (/Test Web/i.test(itemRegex.source)) {
    const testWebBtn = page.locator('.fr-buttons .fr-test-button button:visible, .fr-buttons button.fr-test-button:visible').first();
    if (await testWebBtn.count()) {
      await testWebBtn.click();
      await waitForAjax(page, 800);
      return;
    }
  }
  const testGroup = page.locator('.fr-buttons .btn-group:has(.fr-test-button), .fr-buttons .dropup:has(.fr-test-button)').first();
  await testGroup.locator('button.dropdown-toggle').first().click();
  await waitForAjax(page, 300);
  const item = testGroup.locator('.dropdown-menu a:visible, .dropdown-menu button:visible').filter({ hasText: itemRegex }).first();
  await item.click();
  await waitForAjax(page, 700);
}

async function fillInlineTinyMce(dlg, html) {
  const mceDiv = dlg.locator('.mce-content-body:visible, .xbl-fr-tinymce-div:visible').last();
  if (await mceDiv.count()) {
    await mceDiv.evaluate((el) => el.setAttribute('spellcheck', 'false'));
    await mceDiv.click();
    await dlg.page().waitForTimeout(400);
    await mceDiv.evaluate((el, content) => {
      el.setAttribute('spellcheck', 'false');
      el.innerHTML = content;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }, html);
    await dlg.page().waitForTimeout(300);
  }
}

async function setItemsetRows(dlg, rows) {
  const labelInputs = dlg.locator('input[id*="fb-itemset-label-input"]:visible');
  const valueInputs = dlg.locator('input[id*="fb-itemset-value-input"]:visible');
  const hintInputs = dlg.locator('input[id*="fb-itemset-hint-input"]:visible');
  const currentCount = await labelInputs.count();
  // Trim extra rows if there are more than rows.length
  for (let i = currentCount; i > rows.length; i--) {
    const menuBtn = dlg.locator('.fr-grid-dropdown-button:visible').nth(i - 1);
    await menuBtn.click();
    await waitForAjax(dlg.page(), 200);
    const removeItem = dlg.page().locator('.dropdown-menu a:visible, .dropdown-menu button:visible').filter({ hasText: /Remove Line/i }).first();
    await removeItem.click();
    await waitForAjax(dlg.page(), 250);
  }
  // Add rows if fewer than rows.length
  for (let i = await labelInputs.count(); i < rows.length; i++) {
    await dlg.locator('button[id*="fr-grid-add"]:visible').first().click();
    await waitForAjax(dlg.page(), 250);
  }
  for (let i = 0; i < rows.length; i++) {
    const [label, value, hint] = rows[i];
    await labelInputs.nth(i).fill(label);
    if (value !== undefined) {
      await valueInputs.nth(i).fill(value);
    }
    if (hint !== undefined && (await hintInputs.count()) > i) {
      await hintInputs.nth(i).fill(hint);
    }
  }
  await waitForAjax(dlg.page(), 300);
}

async function openRadioChoicesOnExpense(page, baseUrl) {
  let dlg = page.locator('dialog[id*="dialog-itemsets"][open]').last();
  if (await dlg.count()) return dlg;

  await openFbForm(page, baseUrl, EXPENSE_FB, { height: 950, forceReload: true });
  await openToolboxTab(page, 'Controls');

  // Click New Grid so we have a guaranteed selected empty cell, then insert classic Radio Buttons
  const newGridBtn = page.locator('.fb-toolbox button:visible').filter({ hasText: /New Grid/i }).first();
  await newGridBtn.click();
  await waitForAjax(page, 600);

  const radioTool = page.locator('.fb-toolbox button:visible').filter({ hasText: /Radio Buttons/i }).first();
  await radioTool.click();
  await waitForAjax(page, 800);

  // Open Edit Choices on the newly inserted Radio Buttons control (last radio cell on the page)
  const radioCell = page.locator('.fb-main-inner .fr-grid-td:has(.xforms-select1-appearance-full)').last();
  await radioCell.scrollIntoViewIfNeeded();
  await radioCell.hover({ force: true });
  await page.waitForTimeout(250);
  await page.locator('.fb-control-edit-items:visible').first().click();
  await waitForAjax(page, 600);

  dlg = page.locator('dialog[open]').last();
  await dlg.waitFor({ state: 'visible', timeout: 10000 });

  // Check "Use HTML" checkbox (.fb-html-checkbox)
  const htmlCb = dlg.locator('.fb-html-checkbox input[type="checkbox"]:visible').first();
  if (await htmlCb.count()) {
    if (!(await htmlCb.isChecked())) {
      await htmlCb.check({ force: true });
      await waitForAjax(page, 350);
    }
  }

  await setItemsetRows(dlg, [
    ['Vanilla', 'vanilla', ''],
    ['Chocolate', 'chocolate', 'most <i>delicious</i>'],
    ['Strawberry', 'strawberry', ''],
  ]);
  await blurAndClearHover(page);
  return dlg;
}

async function captureDensityPreview(page, baseUrl, densityLabel, output, { scale, keepPng }) {
  await openFbForm(page, baseUrl, EXPENSE_FB, { height: 1050, forceReload: true });
  const dlg = await openAdvancedDialog(page, /Form Settings/i);
  await dlg.locator('.nav a, .nav button').filter({ hasText: /^Appearance$/i }).first().click();
  await waitForAjax(page, 350);

  const densityOption = dlg.locator('label:visible').filter({ hasText: new RegExp(`^\\s*${densityLabel}\\s*$`, 'i') }).first();
  await densityOption.click();
  await waitForAjax(page, 300);

  await dlg.locator('button:visible').filter({ hasText: /^Apply$/i }).last().click();
  await waitForAjax(page, 600);

  await openTestMenuAndClick(page, /Test Web/i);
  const testDlg = page.locator('dialog[open]').last();
  await testDlg.waitFor({ state: 'visible', timeout: 15000 });
  const iframe = testDlg.locator('iframe').first();
  await iframe.waitFor({ state: 'visible', timeout: 15000 });
  const frame = testDlg.frameLocator('iframe').first();
  await frame.locator('.xbl-fr-section').first().waitFor({ state: 'visible', timeout: 20000 });
  await page.waitForTimeout(800);

  // Fill Employee Full Name and Business Purpose so there is no red validation alert on blur
  const nameInp = frame.locator('.xbl-fr-section').first().locator('input[type="text"]:visible').nth(0);
  if (await nameInp.count()) {
    await nameInp.fill('Elena Rostova');
  }
  const purposeInp = frame.locator('.xbl-fr-section').first().locator('input[type="text"]:visible').nth(1);
  if (await purposeInp.count()) {
    await purposeInp.fill('Q2 Client Workshop in Zurich');
  }
  await waitForAjax(page, 350);
  await frame.locator('body').evaluate(() => document.activeElement?.blur?.());
  await page.waitForTimeout(250);

  const sec = frame.locator('.xbl-fr-section').first();
  fs.mkdirSync(TMP_DIR, { recursive: true });
  const absOut = path.resolve(DOC_ROOT, output);
  fs.mkdirSync(path.dirname(absOut), { recursive: true });
  const rawPng = path.join(TMP_DIR, `${path.basename(absOut, '.webp')}.raw.png`);
  await sec.scrollIntoViewIfNeeded();
  await page.waitForTimeout(250);
  await sec.screenshot({ path: rawPng });

  execFileSync('python3', [
    POSTPROCESS_PY,
    '--input', rawPng,
    '--output', absOut,
    '--mode', 'standard',
    '--scale', String(scale || 2),
  ], { stdio: 'inherit' });
  if (!keepPng && fs.existsSync(rawPng)) fs.unlinkSync(rawPng);

  const dims = execFileSync(
    'python3',
    ['-c', `from PIL import Image; im=Image.open("${absOut}"); print(f"{im.width}x{im.height}")`],
    { encoding: 'utf8' },
  ).trim();
  const [width, height] = dims.split('x').map(Number);
  await closeAllDialogs(page);
  return { output: absOut, width, height };
}

export const shots = [
  // =========================================================================
  // 1. Itemset / Choices Editor (itemset-editor.md)
  // =========================================================================
  {
    id: 'fb-ref-itemset-html',
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-itemset',
    output: 'form-builder/images/fb-itemset-editor-html.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await openRadioChoicesOnExpense(page, baseUrl);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-itemset-remove',
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-itemset',
    output: 'form-builder/images/fb-itemset-editor-remove.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await openRadioChoicesOnExpense(page, baseUrl);
      // Open row 1's dropdown menu so all 6 options (through Remove Line) fit cleanly inside the dialog
      const rowMenuBtn = dlg.locator('.fr-grid-dropdown-button:visible').nth(0);
      await rowMenuBtn.click();
      await waitForAjax(page, 300);
      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await page.keyboard.press('Escape');
      await waitForAjax(page, 200);
      return res;
    },
  },
  {
    id: 'fb-ref-itemset-language',
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-itemset',
    output: 'form-builder/images/fb-itemset-editor-language.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await openRadioChoicesOnExpense(page, baseUrl);
      const langBtn = dlg.locator('a.dropdown-toggle:visible, button.dropdown-toggle:visible').first();
      await langBtn.click();
      await waitForAjax(page, 300);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-itemset-french',
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-itemset',
    output: 'form-builder/images/fb-itemset-editor-french.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await openRadioChoicesOnExpense(page, baseUrl);
      let frItem = dlg.locator('.dropdown-menu a:visible, .dropdown-menu button:visible').filter({ hasText: /Fran/i }).first();
      if (!(await frItem.count())) {
        await dlg.locator('a.dropdown-toggle:visible, button.dropdown-toggle:visible').first().click();
        await waitForAjax(page, 250);
        frItem = dlg.locator('.dropdown-menu a:visible, .dropdown-menu button:visible').filter({ hasText: /Fran/i }).first();
      }
      await frItem.click();
      await waitForAjax(page, 400);
      await setItemsetRows(dlg, [
        ['Vanille', undefined, ''],
        ['Chocolat', undefined, 'le <i>meilleur</i>'],
        ['Fraise', undefined, ''],
      ]);
      await blurAndClearHover(page);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-itemset-filter',
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-itemset',
    output: 'form-builder/images/fb-itemset-editor-filter.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await openRadioChoicesOnExpense(page, baseUrl);
      await dlg.locator('a.dropdown-toggle:visible, button.dropdown-toggle:visible').first().click();
      await waitForAjax(page, 250);
      await dlg.locator('.dropdown-menu a:visible, .dropdown-menu button:visible').filter({ hasText: /English/i }).first().click();
      await waitForAjax(page, 400);
      const advBtn = dlg.locator('button[id*="toggle-advanced-trigger"]:visible').first();
      if (await advBtn.count()) {
        await advBtn.click();
        await waitForAjax(page, 350);
      }
      const filterTa = dlg.locator('textarea:visible').first();
      await filterTa.fill("xxf:non-blank($employee-name) or value != 'strawberry'");
      await filterTa.blur();
      await waitForAjax(page, 400);
      await blurAndClearHover(page);
      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },

  // =========================================================================
  // 2. Actions, HTTP Services & Database Services
  // =========================================================================
  {
    id: 'fb-ref-actions-editor',
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-services',
    output: 'form-builder/images/fb-action-editor.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await openFbForm(page, baseUrl, SERVICES_FB, { height: 1150 });
      const dlg = await openAdvancedDialog(page, /\bActions\b/i);
      await blurAndClearHover(page);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-actions-visual-steps',
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-services',
    output: 'form-builder/images/fb-actions-visual-steps.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      let dlg = page.locator('dialog[open]').last();
      if (!(await dlg.count())) {
        await openFbForm(page, baseUrl, SERVICES_FB, { height: 1150 });
        dlg = await openAdvancedDialog(page, /\bActions\b/i);
      }
      await dlg.getByText('populate-regional-cities').first().click();
      await waitForAjax(page, 500);
      await blurAndClearHover(page);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-actions-code',
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-services',
    output: 'form-builder/images/fb-actions-code.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      let dlg = page.locator('dialog[open]').last();
      if (!(await dlg.count())) {
        await openFbForm(page, baseUrl, SERVICES_FB, { height: 1150 });
        dlg = await openAdvancedDialog(page, /\bActions\b/i);
        await dlg.getByText('populate-regional-cities').first().click();
        await waitForAjax(page, 400);
      }
      const codeTab = dlg.locator('button:visible, a:visible, label:visible').filter({ hasText: /^Code$/i }).first();
      await codeTab.click();
      await waitForAjax(page, 500);
      await blurAndClearHover(page);
      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },
  {
    id: 'fb-ref-http-service-editor',
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-services',
    output: 'form-builder/images/fb-http-service-editor.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await openFbForm(page, baseUrl, SERVICES_FB, { height: 950 });
      const dlg = await openAdvancedDialog(page, /HTTP Services/i);
      await blurAndClearHover(page);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-http-service-advanced',
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-services',
    output: 'form-builder/images/fb-http-service-advanced.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      let dlg = page.locator('dialog[open]').last();
      if (!(await dlg.count())) {
        await openFbForm(page, baseUrl, SERVICES_FB, { height: 950 });
        dlg = await openAdvancedDialog(page, /HTTP Services/i);
      }
      await dlg.locator('.nav-tabs a:visible, .nav-tabs button:visible').filter({ hasText: /^Advanced$/i }).first().click();
      await waitForAjax(page, 400);
      const authCb = dlg.locator('input[type="checkbox"]:visible').nth(1);
      if (!(await authCb.isChecked())) {
        await authCb.check();
        await waitForAjax(page, 300);
      }
      const userInput = dlg.locator('input[type="text"]:visible').first();
      await userInput.fill('msmith');
      const passInput = dlg.locator('input[type="password"]:visible').first();
      if (await passInput.count()) {
        await passInput.fill('s3cr3tP@ss');
      }
      await blurAndClearHover(page);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-http-service-test-headers',
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-services',
    output: 'form-builder/images/fb-http-service-test-headers.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await openFbForm(page, baseUrl, SERVICES_FB, { height: 950, forceReload: true });
      const dlg = await openAdvancedDialog(page, /HTTP Services/i);
      await dlg.locator('button:visible').filter({ hasText: /\bTest\b/i }).first().click();
      await waitForAjax(page, 2000);
      await blurAndClearHover(page);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-http-service-test-xml',
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-services',
    output: 'form-builder/images/fb-http-service-test-xml.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      let dlg = page.locator('dialog[open]').last();
      if (!(await dlg.count())) {
        await openFbForm(page, baseUrl, SERVICES_FB, { height: 950 });
        dlg = await openAdvancedDialog(page, /HTTP Services/i);
        await dlg.locator('button:visible').filter({ hasText: /\bTest\b/i }).first().click();
        await waitForAjax(page, 2000);
      }
      const xmlTab = dlg.locator('.nav-tabs a:visible, .nav-tabs button:visible').filter({ hasText: /XML Response Body/i }).first();
      await xmlTab.click();
      await waitForAjax(page, 400);
      await blurAndClearHover(page);
      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },
  {
    id: 'fb-ref-database-service-editor',
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-services',
    output: 'form-builder/images/fb-database-service-editor.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await openFbForm(page, baseUrl, SERVICES_FB, { height: 950 });
      const dlg = await openAdvancedDialog(page, /Database Services/i);
      // Only click Add One if no service form inputs are currently visible
      const nameInput = dlg.locator('input[id*="fb-database-service-name-input"]:visible').first();
      if (!(await nameInput.count())) {
        await dlg.locator('button:visible').filter({ hasText: /Add One/i }).first().click();
        await waitForAjax(page, 400);
      }
      await dlg.locator('input[id*="fb-database-service-name-input"]:visible').first().fill('list-departments');
      await dlg.locator('input[id*="fb-database-service-datasource-input"]:visible').first().fill('employees');
      const ta = dlg.locator('textarea[id*="fb-database-service-query-textarea"]:visible').first();
      await ta.fill('SELECT dept_no, dept_name\nFROM departments');
      await blurAndClearHover(page);
      await waitForAjax(page, 400);
      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },

  // =========================================================================
  // 3. Test PDF Production (pdf-test.md)
  // =========================================================================
  {
    id: 'fb-ref-test-pdf-no-data',
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-pdf-exp',
    output: 'form-builder/images/fb-test-pdf-no-data.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await openFbForm(page, baseUrl, EXPENSE_FB, { height: 900 });
      await openTestMenuAndClick(page, /Test PDF/i);
      const dlg = page.locator('dialog[open]').last();
      await dlg.waitFor({ state: 'visible', timeout: 10000 });
      await blurAndClearHover(page);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-test-pdf-hints-alerts',
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-pdf-exp',
    output: 'form-builder/images/fb-test-pdf-hints-alerts-required.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      let dlg = page.locator('dialog[open]').last();
      if (!(await dlg.count())) {
        await openFbForm(page, baseUrl, EXPENSE_FB, { height: 900 });
        await openTestMenuAndClick(page, /Test PDF/i);
        dlg = page.locator('dialog[open]').last();
      }
      for (const lbl of [/Show controls hints/i, /Show invalid controls alerts/i, /Style required controls/i]) {
        const cb = dlg.locator('label:visible').filter({ hasText: lbl }).first();
        if (await cb.count()) {
          await cb.click();
          await waitForAjax(page, 200);
        }
      }
      await blurAndClearHover(page);
      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },
  {
    id: 'fb-ref-test-pdf-template',
    group: 'refresh-form-builder-advanced',
    output: 'form-builder/images/fb-test-pdf-use-pdf-template.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await openFbForm(page, baseUrl, W9_FB, { height: 900 });
      await openTestMenuAndClick(page, /Test PDF/i);
      const dlg = page.locator('dialog[open]').last();
      await dlg.waitFor({ state: 'visible', timeout: 10000 });
      const tplLabel = dlg.locator('label:visible').filter({ hasText: /Use PDF template/i }).first();
      if (await tplLabel.count()) {
        await tplLabel.click();
        await waitForAjax(page, 250);
      }
      await blurAndClearHover(page);
      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },
  {
    id: 'fb-ref-test-pdf-use-data',
    group: 'refresh-form-builder-advanced',
    output: 'form-builder/images/fb-test-pdf-use-data.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await openFbForm(page, baseUrl, W9_FB, { height: 900 });
      await openTestMenuAndClick(page, /Test Web/i);
      const testDlg = page.locator('dialog[open]').last();
      await testDlg.waitFor({ state: 'visible', timeout: 15000 });
      await waitForAjax(page, 1200);
      const testPdfBtn = testDlg.locator('button:visible').filter({ hasText: /Test PDF/i }).first();
      await testPdfBtn.click();
      await waitForAjax(page, 600);
      const pdfDlg = page.locator('dialog[open]').last();
      await pdfDlg.waitFor({ state: 'visible', timeout: 10000 });
      await blurAndClearHover(page);
      const res = await captureDialog(page, pdfDlg, output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },

  // =========================================================================
  // 4. Form Settings Rich Text, Form Templates & Form Density
  // =========================================================================
  {
    id: 'fb-ref-form-settings-general-html',
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-form-settings',
    output: 'form-builder/form-settings/fb-general-html.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await openFbForm(page, baseUrl, EXPENSE_FB, { height: 950 });
      const dlg = await openAdvancedDialog(page, /Form Settings/i);
      const htmlLabel = dlg.locator('label:visible').filter({ hasText: /Use HTML/i }).first();
      await htmlLabel.click();
      await waitForAjax(page, 800);
      await fillInlineTinyMce(
        dlg,
        '<p>Please submit your <strong>itemized travel expenses</strong> within 14 days of trip completion. Receipts are required for all items over <em>$25</em>.</p>',
      );
      await page.mouse.move(5, 5);
      await page.waitForTimeout(250);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-form-settings-allow-template',
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-form-settings',
    output: 'form-builder/images/fb-form-settings-allow-template.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      let dlg = page.locator('dialog.fb-dialog-form-settings[open], dialog[id*="dialog-form-settings"][open]').last();
      if (!(await dlg.count())) {
        await openFbForm(page, baseUrl, EXPENSE_FB, { height: 950 });
        dlg = await openAdvancedDialog(page, /Form Settings/i);
      }
      await dlg.locator('.nav a, .nav button').filter({ hasText: /^Form Options$/i }).first().click();
      await waitForAjax(page, 350);
      const tplCb = dlg.locator('.xbl-fr-checkbox-input:has-text("Allow use as form template") input[type="checkbox"]:visible, input[type="checkbox"][id*="template"]:visible').first();
      if (await tplCb.count()) {
        await tplCb.check({ force: true });
        await waitForAjax(page, 350);
      }
      await blurAndClearHover(page);
      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },
  {
    id: 'fb-ref-density-compact',
    group: 'refresh-form-builder-advanced',
    output: 'form-builder/form-settings/fb-form-density-compact.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      return captureDensityPreview(page, baseUrl, 'Compact', output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-density-comfortable',
    group: 'refresh-form-builder-advanced',
    output: 'form-builder/form-settings/fb-form-density-comfortable.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      return captureDensityPreview(page, baseUrl, 'Comfortable', output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-density-roomy',
    group: 'refresh-form-builder-advanced',
    output: 'form-builder/form-settings/fb-form-density-roomy.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      return captureDensityPreview(page, baseUrl, 'Roomy', output, { scale, keepPng });
    },
  },

  // =========================================================================
  // 5. Section Settings & Control Settings Sub-tabs
  // =========================================================================
  {
    id: 'fb-ref-section-settings-short-label',
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-section-settings',
    output: 'form-builder/images/fb-section-settings-short-label.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await openFbForm(page, baseUrl, REPEATS_FB, { height: 950 });
      // Target the repeated workstreams-section (#workstreams-section, 4th section)
      const sec = page.locator('.fb-main-inner .xbl-fr-section[id*="workstreams-section"]').first();
      await sec.scrollIntoViewIfNeeded();
      await sec.hover({ force: true, position: { x: 100, y: 20 } });
      await page.waitForTimeout(250);
      await page.locator('.fb-container-edit-details[title="Section Settings"]:visible, .fb-section-edit-details:visible').first().click();
      await waitForAjax(page, 500);
      const dlg = page.locator('dialog[open]').last();
      await dlg.locator('.nav-tabs a:visible, .nav-tabs button:visible').filter({ hasText: /^Short Label$/i }).first().click();
      await waitForAjax(page, 350);
      const inp = dlg.locator('input[type="text"]:visible, textarea:visible').first();
      if (await inp.count()) {
        await inp.fill('Workstreams');
      }
      await blurAndClearHover(page);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-section-settings-help',
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-section-settings',
    output: 'form-builder/images/fb-section-settings-help.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      let dlg = page.locator('dialog[open]').last();
      if (!(await dlg.count())) {
        await openFbForm(page, baseUrl, REPEATS_FB, { height: 950 });
        const sec = page.locator('.fb-main-inner .xbl-fr-section[id*="workstreams-section"]').first();
        await sec.scrollIntoViewIfNeeded();
        await sec.hover({ force: true, position: { x: 100, y: 20 } });
        await page.waitForTimeout(250);
        await page.locator('.fb-container-edit-details[title="Section Settings"]:visible, .fb-section-edit-details:visible').first().click();
        await waitForAjax(page, 500);
        dlg = page.locator('dialog[open]').last();
      }
      await dlg.locator('.nav-tabs a:visible, .nav-tabs button:visible').filter({ hasText: /^Help(\s+Message)?$/i }).first().click();
      await waitForAjax(page, 350);
      const htmlLabel = dlg.locator('label:visible').filter({ hasText: /Use HTML/i }).first();
      if (await htmlLabel.count()) {
        await htmlLabel.click();
        await waitForAjax(page, 700);
      }
      await fillInlineTinyMce(
        dlg,
        '<p>Add one repetition for each active project workstream. Include the <strong>Lead Owner</strong> and target milestone dates.</p>',
      );
      await page.mouse.move(5, 5);
      await page.waitForTimeout(200);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-section-settings-repetition-label',
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-section-settings',
    output: 'form-builder/images/fb-section-settings-repetition-label.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = page.locator('dialog[open]').last();
      await dlg.locator('.nav-tabs a:visible, .nav-tabs button:visible').filter({ hasText: /^Repetition Label$/i }).first().click();
      await waitForAjax(page, 350);
      const ta = dlg.locator('textarea:visible, input[type="text"]:visible').first();
      if (await ta.count() && !(await ta.inputValue()).trim()) {
        await ta.fill('Workstream: {$workstream-name}');
      }
      await blurAndClearHover(page);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-section-settings-add-repetition-label',
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-section-settings',
    output: 'form-builder/images/fb-section-settings-add-repetition-label.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = page.locator('dialog[open]').last();
      await dlg.locator('.nav-tabs a:visible, .nav-tabs button:visible').filter({ hasText: /^Add Repetition Label$/i }).first().click();
      await waitForAjax(page, 350);
      const ta = dlg.locator('textarea:visible, input[type="text"]:visible').first();
      if (await ta.count() && !(await ta.inputValue()).trim()) {
        await ta.fill('Add a New Workstream');
      }
      await blurAndClearHover(page);
      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },
  {
    id: 'fb-ref-control-settings-explanatory-text',
    group: 'refresh-form-builder-advanced',
    output: 'form-builder/images/fb-control-settings-explanatory-text.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await openFbForm(page, baseUrl, SERVICES_FB, { height: 950 });
      const expCell = page.locator('.fb-main-inner .fr-grid-td:has(.xbl-fr-explanation)').first();
      await expCell.scrollIntoViewIfNeeded();
      await expCell.hover({ force: true });
      await page.waitForTimeout(250);
      await page.locator('.fb-control-edit-details:visible').first().click();
      await waitForAjax(page, 500);
      const dlg = page.locator('dialog[open]').last();
      await dlg.locator('.nav-tabs a:visible, .nav-tabs button:visible').filter({ hasText: /Explan/i }).first().click();
      await waitForAjax(page, 500);
      await blurAndClearHover(page);
      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },
  {
    id: 'fb-ref-control-settings-help',
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-control-settings',
    output: 'form-builder/images/fb-control-settings-help.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await openFbForm(page, baseUrl, EXPENSE_FB, { height: 1050 });
      const cell = page.locator('.fb-main-inner .fr-grid-td:has(.xforms-input)').first();
      await cell.scrollIntoViewIfNeeded();
      await cell.hover({ force: true });
      await page.waitForTimeout(250);
      await page.locator('.fb-control-edit-details:visible').first().click();
      await waitForAjax(page, 500);
      const dlg = page.locator('dialog[open]').last();
      await dlg.locator('.nav-tabs a:visible, .nav-tabs button:visible').filter({ hasText: /Label \/ Hint \/ Help/i }).first().click();
      await waitForAjax(page, 400);
      // 3rd "Use HTML" checkbox is for Help
      const htmlCbs = dlg.locator('label:visible:has-text("Use HTML") input[type="checkbox"], .xbl-fr-checkbox-input:has-text("Use HTML") input[type="checkbox"]');
      const helpHtmlCb = htmlCbs.last();
      await helpHtmlCb.scrollIntoViewIfNeeded();
      await helpHtmlCb.check({ force: true });
      await waitForAjax(page, 800);
      await fillInlineTinyMce(
        dlg,
        '<p>Enter the full legal name of the employee submitting this report:</p><ul><li>Use the name shown on your payroll profile.</li><li>Include middle initial if applicable.</li></ul>',
      );
      await page.mouse.move(5, 5);
      await page.waitForTimeout(250);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fb-ref-control-settings-lang-selector',
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-control-settings',
    output: 'form-builder/images/fb-control-settings-language-selector.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = page.locator('dialog[open]').last();
      await dlg.locator('.nav-tabs a:visible, .nav-tabs button:visible').filter({ hasText: /Label \/ Hint \/ Help/i }).first().click();
      await waitForAjax(page, 350);
      const langBtn = dlg.locator('a.dropdown-toggle:visible, button.dropdown-toggle:visible').first();
      if (await langBtn.count()) {
        await langBtn.click();
        await waitForAjax(page, 250);
        const frItem = dlg.locator('.dropdown-menu a:visible, .dropdown-menu button:visible').filter({ hasText: /Fran/i }).first();
        if (await frItem.count()) {
          await frItem.click();
          await waitForAjax(page, 400);
        }
      }
      await blurAndClearHover(page);
      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },

  // =========================================================================
  // 6. Toolbox Control Groups (toolbox.md, metadata.md)
  // =========================================================================
  ...[
    { id: 'fb-ref-tb-form-structure', heading: 'FORM STRUCTURE', file: 'fb-toolbox-form-structure.webp' },
    { id: 'fb-ref-tb-text-controls', heading: 'TEXT CONTROLS', file: 'fb-toolbox-text-controls.webp' },
    { id: 'fb-ref-tb-number-controls', heading: 'NUMBER CONTROLS', file: 'fb-toolbox-number-controls.webp' },
    { id: 'fb-ref-tb-datetime-controls', heading: 'DATE AND TIME', file: 'fb-toolbox-datetime-controls.webp' },
    { id: 'fb-ref-tb-selection-controls', heading: 'SELECTION CONTROLS', file: 'fb-toolbox-selection-controls.webp' },
    { id: 'fb-ref-tb-international-controls', heading: 'INTERNATIONAL CONTROLS', file: 'fb-toolbox-international-controls.webp' },
    { id: 'fb-ref-tb-us-controls', heading: 'US CONTROLS', file: 'fb-toolbox-us-controls.webp' },
    { id: 'fb-ref-tb-attachment-controls', heading: 'ATTACHMENTS', file: 'fb-toolbox-attachment-controls.webp' },
    { id: 'fb-ref-tb-signatures-consent', heading: 'SIGNATURES & CONSENT', file: 'fb-toolbox-signatures-consent.webp' },
    { id: 'fb-ref-tb-button-controls', heading: 'BUTTONS', file: 'fb-toolbox-button-controls.webp' },
    { id: 'fb-ref-tb-utility-controls', heading: 'UTILITY CONTROLS', file: 'fb-toolbox-utility-controls.webp' },
  ].map(({ id, heading, file }) => ({
    id,
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-toolbox',
    output: `form-builder/images/${file}`,
    async run({ page, baseUrl, output, scale, keepPng }) {
      await openFbForm(page, baseUrl, EXPENSE_FB, { height: 1100 });
      await openToolboxTab(page, 'Controls');
      const groupEl = page.locator('.fb-toolbox .fb-tools').filter({ hasText: new RegExp(`^\\s*${heading}\\b`, 'i') }).first();
      await groupEl.scrollIntoViewIfNeeded();
      // Center the group vertically inside its scroll container so the toolbox bottom border isn't clipped into the shot
      await groupEl.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await page.waitForTimeout(200);
      await blurAndClearHover(page);
      return captureElement(page, groupEl, output, {
        scale,
        keepPng,
        paddingTop: 6,
        paddingLeft: 6,
        paddingRight: 6,
        paddingBottom: 2,
      });
    },
  })),

  // =========================================================================
  // 7. Design-Time Control Category Screenshots from "All form controls" (toolbox.md)
  // =========================================================================
  ...[
    { id: 'fb-ref-dt-text-controls', sectionId: 'fb≡text-controls-section', file: 'text-controls-design-time.webp' },
    { id: 'fb-ref-dt-number-controls', sectionId: 'fb≡number-controls-section', file: 'number-controls-design-time.webp' },
    { id: 'fb-ref-dt-datetime-controls', sectionId: 'fb≡date-time-controls-section', file: 'date-time-controls-design-time.webp' },
    {
      id: 'fb-ref-dt-selection-dropdowns',
      parentId: 'fb≡selection-controls-section',
      sectionId: 'fb≡selection-controls-section≡dropdown-controls-section',
      file: 'selection-dropdowns-design-time.webp',
    },
    {
      id: 'fb-ref-dt-selection-single',
      parentId: 'fb≡selection-controls-section',
      sectionId: 'fb≡selection-controls-section≡single-selection-controls-section',
      file: 'selection-single-design-time.webp',
    },
    {
      id: 'fb-ref-dt-selection-multiple',
      parentId: 'fb≡selection-controls-section',
      sectionId: 'fb≡selection-controls-section≡multiple-selection-controls-section',
      file: 'selection-multiple-design-time.webp',
    },
    {
      id: 'fb-ref-dt-selection-boolean',
      parentId: 'fb≡selection-controls-section',
      sectionId: 'fb≡selection-controls-section≡boolean-rating-controls-section',
      file: 'selection-boolean-design-time.webp',
    },
    { id: 'fb-ref-dt-international-controls', sectionId: 'fb≡international-controls-section', file: 'international-controls-design-time.webp' },
    { id: 'fb-ref-dt-us-controls', sectionId: 'fb≡us-controls-section', file: 'us-controls-design-time.webp' },
    {
      id: 'fb-ref-dt-attachment-files',
      parentId: 'fb≡attachment-controls-section',
      sectionId: 'fb≡attachment-controls-section≡file-attachment-controls-section',
      file: 'attachment-files-design-time.webp',
    },
    {
      id: 'fb-ref-dt-attachment-images',
      parentId: 'fb≡attachment-controls-section',
      sectionId: 'fb≡attachment-controls-section≡image-attachment-controls-section',
      file: 'attachment-images-design-time.webp',
    },
    {
      id: 'fb-ref-dt-attachment-audio-video',
      parentId: 'fb≡attachment-controls-section',
      sectionId: 'fb≡attachment-controls-section≡audio-video-controls-section',
      file: 'attachment-audio-video-design-time.webp',
    },
    { id: 'fb-ref-dt-signatures-consent', sectionId: 'fb≡signature-controls-section', file: 'signatures-consent-design-time.webp' },
    { id: 'fb-ref-dt-button-controls', sectionId: 'fb≡buttons-section', file: 'button-controls-design-time.webp' },
    { id: 'fb-ref-dt-utility-controls', sectionId: 'fb≡utility-controls-section', file: 'utility-controls-design-time.webp' },
  ].map(({ id, parentId = null, sectionId, file }) => ({
    id,
    group: 'refresh-form-builder-advanced',
    sessionKey: 'fb-w2b-controls-dt',
    output: `form-builder/images/${file}`,
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      if (context) {
        await context.setExtraHTTPHeaders({
          'Orbeon-Username': 'alice',
          'Orbeon-Roles': 'orbeon-admin,orbeon-user',
        });
      }
      await openFbForm(page, baseUrl, CONTROLS_FB, { height: 1000 });
      await page.addStyleTag({
        content: '.fr-xforms-inspector, .xbl-fr-xforms-inspector { display: none !important; }',
      });

      const ensureOpen = async (secId) => {
        const isClosed = await page.evaluate((sid) => {
          const el = document.getElementById(sid);
          if (!el) return false;
          const title = el.querySelector(':scope > .fr-section-container > .fr-section-title, .fr-section-title');
          return !!title?.querySelector('.fr-section-closed');
        }, secId);
        if (isClosed) {
          await page.evaluate((sid) => {
            const el = document.getElementById(sid);
            el?.querySelector('.fr-section-title button.btn-link')?.click();
          }, secId);
          await waitForAjax(page, 600);
        }
      };

      const ensureClosed = async (secId) => {
        const isOpen = await page.evaluate((sid) => {
          const el = document.getElementById(sid);
          if (!el) return false;
          const title = el.querySelector(':scope > .fr-section-container > .fr-section-title, .fr-section-title');
          return !!title?.querySelector('.fr-section-open');
        }, secId);
        if (isOpen) {
          await page.evaluate((sid) => {
            const el = document.getElementById(sid);
            el?.querySelector('.fr-section-title button.btn-link')?.click();
          }, secId);
          await waitForAjax(page, 400);
        }
      };

      const topIds = [
        'fb≡text-controls-section',
        'fb≡number-controls-section',
        'fb≡date-time-controls-section',
        'fb≡selection-controls-section',
        'fb≡international-controls-section',
        'fb≡us-controls-section',
        'fb≡attachment-controls-section',
        'fb≡signature-controls-section',
        'fb≡buttons-section',
        'fb≡utility-controls-section',
      ];
      const keepTop = parentId || sectionId;
      for (const tid of topIds) {
        if (tid !== keepTop) await ensureClosed(tid);
      }
      if (parentId) {
        await ensureOpen(parentId);
        // Close sibling subsections so only the target subsection is open
        const subIds = await page.evaluate((pid) => {
          const parent = document.getElementById(pid);
          return parent ? [...parent.querySelectorAll('.xbl-fr-section')].map((s) => s.id) : [];
        }, parentId);
        for (const sid of subIds) {
          if (sid !== sectionId) await ensureClosed(sid);
        }
      }
      await ensureOpen(sectionId);

      // Resize viewport so .fb-main-inner fits the full section without clipping
      const secHeight = await page.evaluate((sid) => {
        const el = document.getElementById(sid);
        return el ? Math.ceil(el.getBoundingClientRect().height) : 800;
      }, sectionId);
      const targetVpHeight = Math.max(950, secHeight + 240);
      await page.setViewportSize({ width: 1440, height: targetVpHeight });
      await page.waitForTimeout(250);

      // Scroll target section to the top of .fb-main-inner
      await page.evaluate((sid) => {
        const el = document.getElementById(sid);
        const container = document.querySelector('.fb-main-inner');
        if (el && container) {
          const elTop = el.getBoundingClientRect().top;
          const cTop = container.getBoundingClientRect().top;
          container.scrollTop += elTop - cTop - 16;
        }
      }, sectionId);
      await page.waitForTimeout(250);
      await blurAndClearHover(page);

      const secLoc = page.locator(`[id="${sectionId}"]`).first();
      return captureElement(page, secLoc, output, {
        scale,
        keepPng,
        paddingTop: 4,
        paddingLeft: 6,
        paddingRight: 6,
        paddingBottom: 2,
      });
    },
  })),
];
