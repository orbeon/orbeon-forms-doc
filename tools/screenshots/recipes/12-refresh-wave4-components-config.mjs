import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import {
  gotoOrbeon,
  captureElement,
  captureUnion,
  captureDialog,
  selectWizardSection,
  waitForAjax,
  TMP_DIR,
  DOC_ROOT,
} from '../lib/capture.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MINIMAL_SECTION_FIXTURE = path.resolve(__dirname, '../fixtures/minimal-repeated-section.xhtml');
const TIME_READONLY_FIXTURE = path.resolve(__dirname, '../fixtures/time-controls-readonly.xhtml');
const POSTPROCESS_PY = path.resolve(DOC_ROOT, 'tools/screenshots/lib/postprocess.py');

const CONTROLS_NEW = '/fr/orbeon-features/controls/new';
const WIZARD_NEW = '/fr/orbeon-features/wizard-and-navigation/new';
const EXPENSE_NEW = '/fr/orbeon-demos/expense-report/new';
const BOOKSHELF_FB = '/fr/orbeon/builder/edit/52c62a05a09601f37a121101468f9f98';
const EXPENSE_FB = '/fr/orbeon/builder/edit/9de81c414b44318ef24b08acc6554a75c8282013';
const INVOICE_FB = '/fr/orbeon/builder/edit/fe5a3fc91925584d9adafb313f199890da79d74b';
const SERVICES_FB = '/fr/orbeon/builder/edit/bf27fe61cf153db2c9fd41d57fdd66aed527d7b7';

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

async function openFbControlSettingsOnCell(page, cell) {
  await cell.scrollIntoViewIfNeeded();
  await cell.hover({ force: true });
  await page.waitForTimeout(250);
  await page.locator('.fb-control-edit-details:visible').first().click();
  await waitForAjax(page, 500);
  const dlg = page.locator('dialog[open]').last();
  await dlg.waitFor({ state: 'visible', timeout: 10000 });
  return dlg;
}

async function insertControlAndOpenSettings(page, baseUrl, btnRegex) {
  await gotoOrbeon(page, baseUrl, EXPENSE_FB, {
    scheme: 'light',
    viewport: { width: 1440, height: 1100 },
    extraWaitMs: 900,
  });
  await closeAllDialogs(page);
  await page.locator('.fb-toolbox button:visible').filter({ hasText: /New Grid/i }).first().click();
  await waitForAjax(page, 500);
  await page.locator('.fb-toolbox button:visible').filter({ hasText: btnRegex }).first().click();
  await waitForAjax(page, 700);
  const cell = page.locator('.fb-main-inner .fr-grid-td.fb-selected').first();
  return openFbControlSettingsOnCell(page, cell);
}

async function ensureControlsNew(page, baseUrl) {
  if (!page.url().includes(CONTROLS_NEW) || !page.url().includes('fr-color-scheme=light')) {
    await gotoOrbeon(page, baseUrl, CONTROLS_NEW, {
      scheme: 'light',
      viewport: { width: 1280, height: 1200 },
      extraWaitMs: 900,
    });
  }
}

async function previewFixtureAndCapture(page, baseUrl, fixturePath, frameTargetSelector, output, { scale, keepPng, pad = 12 } = {}) {
  const xml = fs.readFileSync(fixturePath, 'utf8');
  await gotoOrbeon(page, baseUrl, EXPENSE_FB, {
    scheme: 'light',
    viewport: { width: 1280, height: 950 },
    extraWaitMs: 900,
  });
  await closeAllDialogs(page);
  await page.locator('.fb-toolbox .nav-tabs a, .fb-toolbox .nav-tabs button').filter({ hasText: /^Advanced$/i }).first().click();
  await waitForAjax(page, 300);
  await page.locator('.fb-toolbox button:visible').filter({ hasText: /Edit Source/i }).first().click();
  await waitForAjax(page, 600);
  const srcDlg = page.locator('dialog[open]').last();
  await srcDlg.waitFor({ state: 'visible', timeout: 10000 });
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
  const testWebBtn = page.locator('.fr-buttons .fr-test-button button:visible, .fr-buttons button.fr-test-button:visible').first();
  await testWebBtn.click();
  await waitForAjax(page, 1000);
  const testDlg = page.locator('dialog[open]').last();
  const iframeEl = testDlg.locator('iframe').first();
  const frame = testDlg.frameLocator('iframe').first();
  const target = frame.locator(frameTargetSelector).first();
  await target.waitFor({ state: 'visible', timeout: 15000 });
  await page.waitForTimeout(600);
  await frame.locator('body').evaluate(() => document.activeElement?.blur?.());
  await page.waitForTimeout(200);

  // Measure target relative to main page using iframe box + target box inside iframe
  const iframeBox = await iframeEl.boundingBox();
  const targetBox = await target.boundingBox();
  fs.mkdirSync(TMP_DIR, { recursive: true });
  const absOut = path.resolve(DOC_ROOT, output);
  fs.mkdirSync(path.dirname(absOut), { recursive: true });
  const rawPng = path.join(TMP_DIR, `${path.basename(absOut, '.webp')}.raw.png`);
  if (iframeBox && targetBox) {
    const vp = page.viewportSize() || { width: 1280, height: 950 };
    const x = Math.max(0, Math.floor(targetBox.x - pad));
    const y = Math.max(0, Math.floor(targetBox.y - pad));
    const w = Math.min(Math.ceil(targetBox.width + pad * 2), vp.width - x);
    const h = Math.min(Math.ceil(targetBox.height + pad * 2), vp.height - y);
    await page.screenshot({ path: rawPng, clip: { x, y, width: w, height: h }, animations: 'disabled' });
  } else {
    await target.screenshot({ path: rawPng });
  }
  execFileSync('python3', [POSTPROCESS_PY, '--input', rawPng, '--output', absOut, '--mode', 'standard', '--scale', String(scale || 2)], { stdio: 'inherit' });
  if (!keepPng && fs.existsSync(rawPng)) fs.unlinkSync(rawPng);
  const dims = execFileSync('python3', ['-c', `from PIL import Image; im=Image.open("${absOut}"); print(f"{im.width}x{im.height}")`], { encoding: 'utf8' }).trim();
  const [width, height] = dims.split('x').map(Number);
  await closeAllDialogs(page);
  return { output: absOut, width, height };
}

export const shots = [
  // =========================================================================
  // 1. Component Settings Dialogs (Basic Settings in 2026.1)
  // =========================================================================
  {
    id: 'w4-image-attachment-settings',
    group: 'refresh-wave4',
    output: 'form-runner/component/images/xbl-image-attachment-settings.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, BOOKSHELF_FB, {
        scheme: 'light',
        viewport: { width: 1440, height: 1100 },
        extraWaitMs: 900,
      });
      await closeAllDialogs(page);
      const cell = page.locator('.fb-main-inner .fr-grid-td:has(.xbl-fr-image-attachment)').first();
      const dlg = await openFbControlSettingsOnCell(page, cell);
      // Stay on Basic Settings; configure Maximum Width = Other (1024), Format = JPEG, Quality = High (90%)
      const maxWidthSel = dlg.locator('select[id*="max-width-control"]:visible').first();
      if (await maxWidthSel.count()) {
        const otherVal = await maxWidthSel.evaluate((sel) => {
          const opt = Array.from(sel.options).find((o) => /^Other$/i.test((o.textContent || '').trim()));
          return opt ? opt.value : null;
        });
        if (otherVal !== null) {
          await maxWidthSel.selectOption(otherVal);
          await waitForAjax(page, 400);
          const pxInp = dlg.locator('[id*="max-width-control"] input[type="text"]:visible').first();
          if (await pxInp.count()) await pxInp.fill('1024');
        }
      }
      const fmtSel = dlg.locator('select[id*="format-control"]:visible').first();
      if (await fmtSel.count()) {
        const jpgVal = await fmtSel.evaluate((sel) => {
          const opt = Array.from(sel.options).find((o) => /^JPEG$/i.test((o.textContent || '').trim()));
          return opt ? opt.value : null;
        });
        if (jpgVal !== null) {
          await fmtSel.selectOption(jpgVal);
          await waitForAjax(page, 300);
        }
      }
      const qualSel = dlg.locator('select[id*="quality-control"]:visible').first();
      if (await qualSel.count()) {
        const highVal = await qualSel.evaluate((sel) => {
          const opt = Array.from(sel.options).find((o) => /High/i.test(o.textContent || ''));
          return opt ? opt.value : null;
        });
        if (highVal !== null) {
          await qualSel.selectOption(highVal);
          await waitForAjax(page, 300);
        }
      }
      await blurAndClearHover(page);
      const customProps = dlg.locator('[id*="custom-properties"]').first();
      const res = await captureElement(page, customProps, output, { paddingTop: 4, paddingRight: 8, paddingBottom: 10, paddingLeft: 10, scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },
  {
    id: 'w4-attachment-control-settings',
    group: 'refresh-wave4',
    output: 'form-runner/component/images/xbl-attachment-control-settings.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await insertControlAndOpenSettings(page, baseUrl, /Single File Attachment/i);
      const nameInp = dlg.locator('input[id*="control-name-input"]:visible').first();
      if (await nameInp.count()) {
        await nameInp.fill('attachment');
        await waitForAjax(page, 300);
      }
      await blurAndClearHover(page);
      const customProps = dlg.locator('[id*="custom-properties"]').first();
      const res = await captureElement(page, customProps, output, { paddingTop: 4, paddingRight: 8, paddingBottom: 10, paddingLeft: 10, scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },
  {
    id: 'w4-dropdown-date-settings',
    group: 'refresh-wave4',
    output: 'form-runner/component/images/xbl-dropdown-date-years.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await insertControlAndOpenSettings(page, baseUrl, /^\s*Date\s/i);
      const nameInp = dlg.locator('input[id*="control-name-input"]:visible').first();
      if (await nameInp.count()) {
        await nameInp.fill('expiration-date');
      }
      // Switch Control Appearance to Dropdown Date
      const ddDateLabel = dlg.locator('label:visible').filter({ hasText: /Dropdown Date/i }).first();
      if (await ddDateLabel.count()) {
        await ddDateLabel.click();
        await waitForAjax(page, 600);
      }
      // Fill Start year / End year AVT inputs under custom-properties
      const customInputs = dlg.locator('[id*="custom-properties"] input[type="text"]:visible');
      if ((await customInputs.count()) >= 2) {
        await customInputs.nth(0).fill('{year-from-date(current-date())}');
        await customInputs.nth(1).fill('{year-from-date(current-date())+10}');
        await waitForAjax(page, 300);
      }
      await blurAndClearHover(page);
      const customProps = dlg.locator('[id*="custom-properties"]').first();
      const res = await captureElement(page, customProps, output, { paddingTop: 4, paddingRight: 8, paddingBottom: 10, paddingLeft: 10, scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },
  {
    id: 'w4-date-settings',
    group: 'refresh-wave4',
    output: 'form-runner/component/images/xbl-date-settings.webp',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      if (context) {
        await context.setExtraHTTPHeaders({
          'Orbeon-Username': 'alice',
          'Orbeon-Roles': 'orbeon-admin,orbeon-user',
        });
      }
      await gotoOrbeon(page, baseUrl, EXPENSE_FB, {
        scheme: 'light',
        viewport: { width: 1440, height: 1100 },
        extraWaitMs: 900,
      });
      await closeAllDialogs(page);
      const cell = page.locator('.fb-main-inner .fr-grid-td:has(.xbl-fr-date):not(:has(.xbl-fr-date-range))').first();
      const dlg = await openFbControlSettingsOnCell(page, cell);
      const customFmt = dlg.locator('[id*="custom-properties"] label:visible').filter({ hasText: /^Custom format$/i }).first();
      if (await customFmt.count()) {
        await customFmt.click();
        await waitForAjax(page, 400);
      }
      const firstComp = dlg.locator('[id*="first-component-control"] select:visible').first();
      if (await firstComp.count()) {
        await firstComp.selectOption('Day');
        await waitForAjax(page, 300);
      }
      const sep = dlg.locator('[id*="separator-control"] select:visible').first();
      if (await sep.count()) {
        await sep.selectOption('.');
        await waitForAjax(page, 300);
      }
      const pad = dlg.locator('[id*="is-pad-day-month-digits-control"] label:visible').filter({ hasText: /^Leading zero \(01\)$/i }).first();
      if (await pad.count()) {
        await pad.click();
        await waitForAjax(page, 400);
      }
      await blurAndClearHover(page);
      const customProps = dlg.locator('[id*="custom-properties"]').first();
      const res = await captureElement(page, customProps, output, { paddingTop: 4, paddingRight: 8, paddingBottom: 10, paddingLeft: 10, scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },
  {
    id: 'w4-time-settings',
    group: 'refresh-wave4',
    output: 'form-runner/component/images/xbl-time-settings.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await insertControlAndOpenSettings(page, baseUrl, /^\s*Time\s/i);
      const nameInp = dlg.locator('input[id*="control-name-input"]:visible').first();
      if (await nameInp.count()) {
        await nameInp.fill('departure-time');
      }
      const customFmt = dlg.locator('[id*="custom-properties"] label:visible').filter({ hasText: /^Custom format$/i }).first();
      if (await customFmt.count()) {
        await customFmt.click();
        await waitForAjax(page, 400);
      }
      await blurAndClearHover(page);
      const customProps = dlg.locator('[id*="custom-properties"]').first();
      const res = await captureElement(page, customProps, output, { paddingTop: 4, paddingRight: 8, paddingBottom: 10, paddingLeft: 10, scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },
  {
    id: 'w4-time-controls-readonly',
    group: 'refresh-wave4',
    output: 'form-runner/component/images/xbl-time-controls-readonly.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      return previewFixtureAndCapture(page, baseUrl, TIME_READONLY_FIXTURE, '.xbl-fr-grid', output, { scale, keepPng, pad: 12 });
    },
  },
  {
    id: 'w4-hidden-design-time',
    group: 'refresh-wave4',
    output: 'form-runner/component/images/xbl-hidden.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, EXPENSE_FB, {
        scheme: 'light',
        viewport: { width: 1440, height: 1000 },
        extraWaitMs: 900,
      });
      await closeAllDialogs(page);
      await page.locator('.fb-toolbox button:visible').filter({ hasText: /New Section/i }).first().click();
      await waitForAjax(page, 600);
      await page.locator('.fb-toolbox button:visible').filter({ hasText: /Hidden Field/i }).first().click();
      await waitForAjax(page, 700);
      const cell = page.locator('.fb-main-inner .fr-grid-td.fb-selected').first();
      // Rename to 'validating' to match hidden.md example
      const dlg = await openFbControlSettingsOnCell(page, cell);
      const nameInp = dlg.locator('input[id*="control-name-input"]:visible').first();
      if (await nameInp.count()) {
        await nameInp.fill('validating');
      }
      await dlg.locator('button:visible').filter({ hasText: /^Apply$/i }).last().click();
      await waitForAjax(page, 500);
      const cell2 = page.locator('.fb-main-inner .fr-grid-td.fb-selected').first();
      await cell2.scrollIntoViewIfNeeded();
      await cell2.hover({ force: true });
      await page.waitForTimeout(300);
      return captureElement(page, cell2, output, {
        paddingTop: 28,
        paddingRight: 44,
        paddingBottom: 14,
        paddingLeft: 6,
        scale,
        keepPng,
      });
    },
  },
  {
    id: 'w4-dynamic-dropdown-appearance',
    group: 'refresh-wave4',
    sessionKey: 'w4-dyn-settings',
    output: 'form-runner/component/images/xbl-dynamic-dropdown-appearance.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await insertControlAndOpenSettings(page, baseUrl, /Dynamic Dropdown/i);
      const nameInp = dlg.locator('input[id*="control-name-input"]:visible').first();
      if (await nameInp.count()) {
        await nameInp.fill('country');
      }
      await blurAndClearHover(page);
      const appearanceSec = dlg.locator('.fb-sel-appearance-section').first();
      const styleSubpanel = dlg.locator('.fb-sel-subpanel').first();
      return captureUnion(page, [appearanceSec, styleSubpanel], output, { paddingTop: 4, paddingRight: 8, paddingBottom: 10, paddingLeft: 10, scale, keepPng });
    },
  },
  {
    id: 'w4-dynamic-dropdown-open',
    group: 'refresh-wave4',
    sessionKey: 'w4-dyn-settings',
    output: 'form-runner/component/images/xbl-dynamic-dropdown-open.webp',
    async run({ page, output, scale, keepPng }) {
      const dlg = page.locator('dialog[open]').last();
      const formulaLabel = dlg.locator('[id*="fb-sel-open-selection"] label:visible').filter({ hasText: /^Formula$/i }).first();
      if (await formulaLabel.count()) {
        await formulaLabel.click();
        await waitForAjax(page, 500);
      }
      const formulaInp = dlg.locator('[id*="fb-sel-open-selection-formula"] textarea:visible, [id*="fb-sel-open-selection-formula"] input:visible').first();
      if (await formulaInp.count()) {
        await formulaInp.fill("$country != 'switzerland'");
        await waitForAjax(page, 300);
      }
      await blurAndClearHover(page);
      const openGroup = dlg.locator('.fb-sel-open-group').first();
      const res = await captureElement(page, openGroup, output, { padding: 12, scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },
  {
    id: 'w4-publish-confirmation',
    group: 'refresh-wave4',
    output: 'form-builder/images/fb-publish-confirmation.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const formName = `publish-demo-${Date.now().toString(36)}`;
      await gotoOrbeon(page, baseUrl, '/fr/orbeon/builder/new', {
        scheme: 'light',
        viewport: { width: 1280, height: 900 },
        extraWaitMs: 900,
      });
      // In 2026.1, /fr/orbeon/builder/new opens the template picker; click "Set Form Name…"
      const metaDlg = page.locator('dialog[open]').last();
      await metaDlg.waitFor({ state: 'visible', timeout: 10000 });
      const setFormNameBtn = metaDlg.locator('button:visible').filter({ hasText: /Set Form Name/i }).first();
      if (await setFormNameBtn.count()) {
        await setFormNameBtn.click();
        await waitForAjax(page, 500);
      }
      const appInp = metaDlg.locator('input[id*="fb-app-name-input"]:visible').first();
      const formInp = metaDlg.locator('input[id*="fb-form-name-input"]:visible').first();
      const titleInp = metaDlg.locator('input[id*="fb-title-input"]:visible').first();
      await appInp.fill('orbeon-screenshots');
      await formInp.fill(formName);
      if (await titleInp.count()) await titleInp.fill('Publish Demo');
      await waitForAjax(page, 300);
      await metaDlg.locator('button:visible').filter({ hasText: /^Start Editing$/i }).last().click();
      await waitForAjax(page, 900);

      // Save first so Publish works cleanly, then click Publish in Form Builder footer
      const saveBtn = page.locator('.fr-buttons button:visible').filter({ hasText: /\bSave\b/i }).first();
      await saveBtn.click();
      await waitForAjax(page, 1000);
      const publishBtn = page.locator('.fr-buttons button:visible').filter({ hasText: /\bPublish\b/i }).first();
      await publishBtn.click();
      await waitForAjax(page, 600);
      const dlg = page.locator('dialog[open]').last();
      await dlg.waitFor({ state: 'visible', timeout: 10000 });
      const confirmPublish = dlg.locator('button:visible').filter({ hasText: /^\s*Publish\s*$/i }).last();
      await confirmPublish.click();
      // Wait for post-publish success message
      await dlg.getByText(/published successfully/i).first().waitFor({ state: 'visible', timeout: 15000 });
      await waitForAjax(page, 500);
      await blurAndClearHover(page);
      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await closeAllDialogs(page);

      // Clean up the temporary published form definition & builder data so the DB stays clean
      try {
        const docId = page.url().match(/\/edit\/([0-9a-f]+)/i)?.[1];
        await page.request.delete(`${baseUrl}/fr/service/persistence/crud/orbeon-screenshots/${formName}/form/form.xhtml`, {
          headers: { 'Orbeon-Form-Definition-Version': '1' },
        });
        if (docId) {
          await page.request.delete(`${baseUrl}/fr/service/persistence/crud/orbeon/builder/data/${docId}/data.xml`);
        }
      } catch {
        // Best-effort cleanup
      }
      return res;
    },
  },
  {
    id: 'w4-dynamic-dropdown-exact',
    group: 'refresh-wave4',
    sessionKey: 'w4-services-fb',
    output: 'form-runner/component/images/xbl-dynamic-dropdown-settings.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, SERVICES_FB, {
        scheme: 'light',
        viewport: { width: 1440, height: 1000 },
        extraWaitMs: 900,
      });
      await closeAllDialogs(page);
      const dynCell = page.locator('.fb-main-inner .fr-grid-td:has(.xbl-fr-databound-select1, .xbl-fr-databound-select1-search)').first();
      await dynCell.scrollIntoViewIfNeeded();
      await dynCell.hover({ force: true });
      await page.waitForTimeout(250);
      await page.locator('.fb-control-edit-items:visible').first().click();
      await waitForAjax(page, 600);
      const dlg = page.locator('dialog[open]').last();
      await dlg.waitFor({ state: 'visible', timeout: 10000 });
      // Ensure HTTP Service source button shows selected state if needed
      const httpBtn = dlg.locator('button:visible, label:visible').filter({ hasText: /HTTP Service/i }).first();
      if (await httpBtn.count()) {
        await httpBtn.click();
        await waitForAjax(page, 300);
      }
      // Toggle Service performs search = No so URL shows all countries & Auto-select/Store label are active
      const searchNo = dlg.locator('[id*="fb-sel-performs-search"] label:visible').filter({ hasText: /^No$/i }).first();
      if (await searchNo.count()) {
        await searchNo.click();
        await waitForAjax(page, 400);
      }
      const urlInp = dlg.locator('input[type="text"]:visible').first();
      if (await urlInp.count()) {
        await urlInp.fill('/fr/service/custom/orbeon/controls/countries');
        await waitForAjax(page, 200);
      }
      await blurAndClearHover(page);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'w4-dynamic-dropdown-service-search',
    group: 'refresh-wave4',
    sessionKey: 'w4-services-fb',
    output: 'form-runner/component/images/xbl-dynamic-dropdown-service-search.webp',
    async run({ page, output, scale, keepPng }) {
      const dlg = page.locator('dialog[open]').last();
      const searchYes = dlg.locator('[id*="fb-sel-performs-search"] label:visible').filter({ hasText: /^Yes$/i }).first();
      if (await searchYes.count()) {
        await searchYes.click();
        await waitForAjax(page, 400);
      }
      const urlInp = dlg.locator('input[type="text"]:visible').first();
      if (await urlInp.count()) {
        await urlInp.fill('/fr/service/custom/orbeon/controls/countries?country-name={$fr-search-value}');
        await waitForAjax(page, 200);
      }
      await blurAndClearHover(page);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'w4-dynamic-dropdown-service-paging',
    group: 'refresh-wave4',
    sessionKey: 'w4-services-fb',
    output: 'form-runner/component/images/xbl-dynamic-dropdown-service-paging.webp',
    async run({ page, output, scale, keepPng }) {
      const dlg = page.locator('dialog[open]').last();
      const pagingYes = dlg.locator('[id*="fb-sel-supports-paging"] label:visible').filter({ hasText: /^Yes$/i }).first();
      if (await pagingYes.count()) {
        await pagingYes.click();
        await waitForAjax(page, 500);
      }
      const urlInp = dlg.locator('input[type="text"]:visible').first();
      if (await urlInp.count()) {
        await urlInp.fill('/fr/service/custom/orbeon/controls/countries?country-name={$fr-search-value}&page={$fr-search-page}');
        await waitForAjax(page, 200);
      }
      const lastPageInp = dlg.locator('[id*="fb-sel-is-last-page"] input:visible').first();
      if (await lastPageInp.count()) {
        await lastPageInp.fill('/countries/@is-last-page = \'true\'');
        await waitForAjax(page, 200);
      }
      await blurAndClearHover(page);
      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },
  {
    id: 'w4-section-repeat-minimal',
    group: 'refresh-wave4',
    output: 'form-runner/component/images/xbl-section-repeat-minimal.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      return previewFixtureAndCapture(page, baseUrl, MINIMAL_SECTION_FIXTURE, '.xbl-fr-section', output, { scale, keepPng, pad: 10 });
    },
  },

  // =========================================================================
  // 2. Alert Dialog & Form Runner Buttons Bar
  // =========================================================================
  {
    id: 'w4-alert-dialog-confirm',
    group: 'refresh-wave4',
    output: 'form-runner/component/images/xbl-alert-dialog.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, EXPENSE_NEW, {
        scheme: 'light',
        viewport: { width: 1200, height: 800 },
        extraWaitMs: 800,
      });
      const clearBtn = page.locator('.fr-buttons button:visible').filter({ hasText: /\bClear\b/i }).first();
      await clearBtn.click();
      await waitForAjax(page, 500);
      const dlg = page.locator('dialog[open]').last();
      await dlg.waitFor({ state: 'visible', timeout: 10000 });
      await blurAndClearHover(page);
      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },
  {
    id: 'w4-form-runner-buttons-bar',
    group: 'refresh-wave4',
    output: 'form-runner/advanced/fr-w9-form-buttons.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, WIZARD_NEW, {
        scheme: 'light',
        viewport: { width: 1200, height: 820 },
        extraWaitMs: 800,
      });
      await blurAndClearHover(page);
      const btns = page.locator('.fr-buttons').first();
      await btns.scrollIntoViewIfNeeded();
      return captureElement(page, btns, output, { padding: 0, scale, keepPng });
    },
  },

  // =========================================================================
  // 3. XForms Core Controls
  // =========================================================================
  {
    id: 'w4-xforms-input-simple',
    group: 'refresh-wave4',
    sessionKey: 'w4-controls',
    output: 'xforms/images/xforms-input-simple.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureControlsNew(page, baseUrl);
      await selectWizardSection(page, 'Text Controls');
      const cell = page.locator('.fr-grid-td:has(.xforms-input)').first();
      await cell.scrollIntoViewIfNeeded();
      await blurAndClearHover(page);
      return captureElement(page, cell, output, { padding: 10, scale, keepPng });
    },
  },
  {
    id: 'w4-xforms-textarea-unformatted',
    group: 'refresh-wave4',
    sessionKey: 'w4-controls',
    output: 'xforms/images/xforms-textarea-unformatted.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureControlsNew(page, baseUrl);
      await selectWizardSection(page, 'Text Controls');
      const ctrl = page.locator('.xforms-textarea').first();
      await ctrl.scrollIntoViewIfNeeded();
      await blurAndClearHover(page);
      return captureElement(page, ctrl, output, { padding: 12, scale, keepPng });
    },
  },
  {
    id: 'w4-xforms-textarea-formatted',
    group: 'refresh-wave4',
    sessionKey: 'w4-controls',
    output: 'xforms/images/xforms-textarea-formatted.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureControlsNew(page, baseUrl);
      await selectWizardSection(page, 'Text Controls');
      const cell = page.locator('.fr-grid-td:has(.xbl-fr-tinymce)').first();
      await cell.scrollIntoViewIfNeeded();
      const mceDiv = cell.locator('.mce-content-body:visible').first();
      if (await mceDiv.count()) {
        await mceDiv.evaluate((el) => {
          el.setAttribute('spellcheck', 'false');
        });
        await mceDiv.click();
        await page.waitForTimeout(400);
      }
      return captureElement(page, cell, output, { padding: 10, scale, keepPng });
    },
  },
  {
    id: 'w4-xforms-datepicker-simple',
    group: 'refresh-wave4',
    sessionKey: 'w4-controls',
    output: 'xforms/images/xforms-datepicker-simple.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureControlsNew(page, baseUrl);
      await selectWizardSection(page, 'Date and Time');
      const dateCtrl = page.locator('.xbl-fr-date:visible').first();
      await dateCtrl.scrollIntoViewIfNeeded();
      const calBtn = dateCtrl.locator('.add-on, button, .input-append span').last();
      await calBtn.click({ force: true });
      await waitForAjax(page, 400);
      const picker = page.locator('.datepicker-dropdown:visible, .datepicker:visible').first();
      if (await picker.count()) {
        const res = await captureUnion(page, [dateCtrl, picker], output, {
          paddingTop: 8,
          paddingRight: 8,
          paddingBottom: 6,
          paddingLeft: 8,
          scale,
          keepPng,
        });
        await page.keyboard.press('Escape');
        return res;
      }
      return captureElement(page, dateCtrl, output, { padding: 10, scale, keepPng });
    },
  },
  {
    id: 'w4-xforms-input-dates-times',
    group: 'refresh-wave4',
    sessionKey: 'w4-controls',
    output: 'xforms/images/xforms-input-dates-times.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureControlsNew(page, baseUrl);
      await selectWizardSection(page, 'Date and Time');
      await blurAndClearHover(page);
      const dateCells = page.locator('.fr-grid-td:has(.xbl-fr-date):visible');
      const dtCell = page.locator('.fr-grid-td:has(.xbl-fr-datetime):visible').first();
      const rangeCell = page.locator('.fr-grid-td:has(.xbl-fr-date-range):visible').first();
      const targets = [];
      if ((await dateCells.count()) >= 1) targets.push(dateCells.nth(0));
      if ((await dateCells.count()) >= 2) targets.push(dateCells.nth(1));
      if (await dtCell.count()) targets.push(dtCell);
      if (await rangeCell.count()) targets.push(rangeCell);
      return captureUnion(page, targets, output, {
        paddingTop: 12,
        paddingRight: 12,
        paddingBottom: 6,
        paddingLeft: 12,
        scale,
        keepPng,
      });
    },
  },
  {
    id: 'w4-xforms-buttons',
    group: 'refresh-wave4',
    sessionKey: 'w4-controls',
    output: 'xforms/images/xforms-buttons-appearances.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureControlsNew(page, baseUrl);
      await selectWizardSection(page, 'Buttons');
      await blurAndClearHover(page);
      const sec = page.locator('.xbl-fr-section:visible').last();
      const grid = sec.locator('.xbl-fr-grid').first();
      return captureElement(page, (await grid.count()) ? grid : sec, output, {
        paddingTop: 2,
        paddingRight: 10,
        paddingBottom: 8,
        paddingLeft: 10,
        scale,
        keepPng,
      });
    },
  },
];
