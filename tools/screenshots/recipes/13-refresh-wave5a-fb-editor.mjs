import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import {
  gotoOrbeon,
  capturePage,
  captureElement,
  captureUnion,
  captureDialog,
  waitForAjax,
  TMP_DIR,
  DOC_ROOT,
} from '../lib/capture.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GRID_12_WIDTHS_FIXTURE = path.resolve(__dirname, '../fixtures/grid-12-column-widths.xhtml');
const SHORT_LABEL_FIXTURE = path.resolve(__dirname, '../fixtures/short-label-wizard.xhtml');
const PRESENTERS_FIXTURE = path.resolve(__dirname, '../fixtures/repeated-grid-presenters.xhtml');
const POSTPROCESS_PY = path.resolve(DOC_ROOT, 'tools/screenshots/lib/postprocess.py');

const PTA_EDIT = '/fr/orbeon-demos/pta-remittance/edit/aed126ad8341b629f3b19ee7f3e9d4f7c83ebfe5';
const FORMULAS_NEW = '/fr/orbeon-features/formulas/new';
const VALIDATION_NEW = '/fr/orbeon-features/validation-and-alerts/new';
const REPEATED_GRIDS_NEW = '/fr/orbeon-features/repeated-grids/new';

const BOOKSHELF_FB = '/fr/orbeon/builder/edit/52c62a05a09601f37a121101468f9f98';
const EXPENSE_FB = '/fr/orbeon/builder/edit/9de81c414b44318ef24b08acc6554a75c8282013';
const INVOICE_FB = '/fr/orbeon/builder/edit/fe5a3fc91925584d9adafb313f199890da79d74b';
const REPEATED_GRIDS_FB = '/fr/orbeon/builder/edit/6395a52c1f72c22e27ae2e0c7b136d4e942ed577';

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

async function loadFixtureIntoFb(page, baseUrl, fixturePath, { viewport = { width: 1440, height: 1000 } } = {}) {
  const xml = fs.readFileSync(fixturePath, 'utf8');
  await gotoOrbeon(page, baseUrl, EXPENSE_FB, { scheme: 'light', viewport, extraWaitMs: 900 });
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
}

async function captureFromTestWeb(page, frameSelector, output, { scale, keepPng, pad = 12, beforeCapture = null } = {}) {
  const testWebBtn = page.locator('.fr-buttons .fr-test-button button:visible, .fr-buttons button.fr-test-button:visible').first();
  await testWebBtn.click();
  await waitForAjax(page, 1000);
  const testDlg = page.locator('dialog[open]').last();
  const frame = testDlg.frameLocator('iframe').first();
  const target = frame.locator(frameSelector).first();
  await target.waitFor({ state: 'visible', timeout: 15000 });
  await page.waitForTimeout(600);
  if (beforeCapture) {
    await beforeCapture(frame, page);
    await page.waitForTimeout(400);
  }
  await frame.locator('body').evaluate(() => document.activeElement?.blur?.());
  await page.waitForTimeout(200);
  const targetBox = await target.boundingBox();
  fs.mkdirSync(TMP_DIR, { recursive: true });
  const absOut = path.resolve(DOC_ROOT, output);
  fs.mkdirSync(path.dirname(absOut), { recursive: true });
  const rawPng = path.join(TMP_DIR, `${path.basename(absOut, '.webp')}.raw.png`);
  if (targetBox) {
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
  return { output: absOut, width, height, frame, testDlg };
}

export const shots = [
  // =========================================================================
  // Item 1: Permissions (Organization Owner) & Table of Contents (Top / Left)
  // =========================================================================
  {
    id: 'w5a-permissions-org-owner',
    group: 'refresh-wave5a',
    output: 'configuration/images/fb-permissions-organization-owner.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, EXPENSE_FB, {
        scheme: 'light',
        viewport: { width: 1440, height: 1000 },
        extraWaitMs: 900,
      });
      await closeAllDialogs(page);
      await page.locator('.fb-toolbox .nav-tabs a, .fb-toolbox .nav-tabs button').filter({ hasText: /^Advanced$/i }).first().click();
      await waitForAjax(page, 300);
      await page.locator('.fb-toolbox button:visible').filter({ hasText: /Permissions/i }).first().click();
      await waitForAjax(page, 600);
      const dlg = page.locator('dialog[open]').last();
      await dlg.waitFor({ state: 'visible', timeout: 10000 });
      // Enable permissions
      const enableCb = dlg.locator('input[type="checkbox"]:visible').first();
      if (!(await enableCb.isChecked())) {
        await enableCb.check({ force: true });
        await waitForAjax(page, 400);
      }
      // Check Anyone -> Create (row 0, col 0) and Owner -> Update
      const anyoneCreate = dlg.locator('tr:has-text("Anyone") input[type="checkbox"]:visible').first();
      if (await anyoneCreate.count() && !(await anyoneCreate.isChecked())) {
        await anyoneCreate.check({ force: true });
        await waitForAjax(page, 250);
      }
      const ownerUpdate = dlg.locator('tr:has-text("Owner") input[type="checkbox"]:visible').nth(1);
      if (await ownerUpdate.count() && !(await ownerUpdate.isChecked())) {
        await ownerUpdate.check({ force: true });
        await waitForAjax(page, 250);
      }
      // Add two roles: "Organization Owner" and "admin"
      const addRoleBtn = dlg.locator('button.fr-grid-add:visible, .fr-grid-add button:visible, a.fr-grid-add:visible, .fa-plus-circle').first();
      if (await addRoleBtn.count()) {
        await addRoleBtn.click({ force: true });
        await waitForAjax(page, 350);
        await addRoleBtn.click({ force: true });
        await waitForAjax(page, 350);
      }
      const roleInputs = dlg.locator('input[type="text"]:visible');
      const rCount = await roleInputs.count();
      if (rCount >= 2) {
        await roleInputs.nth(rCount - 2).fill('Organization Owner');
        await roleInputs.nth(rCount - 1).fill('admin');
        await waitForAjax(page, 300);
        // Check Update on Organization Owner row, Delete & List on admin row
        const rows = dlg.locator('tbody tr:visible');
        const rowCount = await rows.count();
        if (rowCount >= 2) {
          const orgCbs = rows.nth(rowCount - 2).locator('input[type="checkbox"]:visible');
          if ((await orgCbs.count()) >= 3) await orgCbs.nth(2).check({ force: true });
          const adminCbs = rows.nth(rowCount - 1).locator('input[type="checkbox"]:visible');
          if ((await adminCbs.count()) >= 5) {
            await adminCbs.nth(3).check({ force: true });
            await adminCbs.nth(4).check({ force: true });
          }
          await waitForAjax(page, 300);
        }
      }
      await blurAndClearHover(page);
      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },
  {
    id: 'w5a-toc-top',
    group: 'refresh-wave5a',
    output: 'form-runner/images/fr-toc-top.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, PTA_EDIT, {
        scheme: 'light',
        viewport: { width: 1280, height: 920 },
        extraWaitMs: 900,
      });
      await blurAndClearHover(page);
      return capturePage(page, output, { width: 1280, height: 920, scale, keepPng });
    },
  },
  {
    id: 'w5a-toc-left',
    group: 'refresh-wave5a',
    output: 'form-runner/images/fr-toc-left.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, FORMULAS_NEW, {
        scheme: 'light',
        viewport: { width: 1280, height: 900 },
        extraWaitMs: 900,
      });
      await blurAndClearHover(page);
      return capturePage(page, output, { width: 1280, height: 900, scale, keepPng });
    },
  },

  // =========================================================================
  // Item 2: Creating your first form definition — Set Form Name dialog
  // =========================================================================
  {
    id: 'w5a-new-form-name-dialog',
    group: 'refresh-wave5a',
    output: 'form-builder/images/fb-new-form-name-dialog.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon/builder/new', {
        scheme: 'light',
        viewport: { width: 1280, height: 900 },
        extraWaitMs: 900,
      });
      const dlg = page.locator('dialog[open]').last();
      await dlg.waitFor({ state: 'visible', timeout: 10000 });
      await dlg.locator('button:visible').filter({ hasText: /Set Form Name/i }).first().click();
      await waitForAjax(page, 600);
      const dlg2 = page.locator('dialog[open]').last();
      await dlg2.locator('input[id*="fb-app-name-input"]:visible').first().fill('acme');
      await dlg2.locator('input[id*="fb-form-name-input"]:visible').first().fill('registration');
      await dlg2.locator('input[id*="fb-title-input"]:visible').first().fill('Event Registration');
      await waitForAjax(page, 300);
      await blurAndClearHover(page);
      return captureDialog(page, dlg2, output, { scale, keepPng });
    },
  },

  // =========================================================================
  // Item 3 & Item 5: 12-column & 24-column layout, Grid icons, Cell dragging
  // =========================================================================
  {
    id: 'w5a-grid-icons',
    group: 'refresh-wave5a',
    output: 'form-builder/images/fb-grid-icons.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, BOOKSHELF_FB, {
        scheme: 'light',
        viewport: { width: 1440, height: 1000 },
        extraWaitMs: 900,
      });
      await closeAllDialogs(page);
      const grid = page.locator('.fb-main-inner .xbl-fr-grid').first();
      await grid.scrollIntoViewIfNeeded();
      await grid.hover({ force: true });
      await page.waitForTimeout(350);
      return captureElement(page, grid, output, {
        paddingTop: 4,
        paddingRight: 20,
        paddingBottom: 16,
        paddingLeft: 56,
        maxHeight: 360,
        scale,
        keepPng,
      });
    },
  },
  {
    id: 'w5a-runtime-grid-cell-widths',
    group: 'refresh-wave5a',
    output: 'form-runner/images/fr-runtime-grid-cell-widths.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await loadFixtureIntoFb(page, baseUrl, GRID_12_WIDTHS_FIXTURE, { viewport: { width: 1280, height: 1280 } });
      const res = await captureFromTestWeb(page, '.xbl-fr-section', output, { scale, keepPng, pad: 10 });
      await closeAllDialogs(page);
      return { output: res.output, width: res.width, height: res.height };
    },
  },
  {
    id: 'w5a-grid-drag-horizontal-12',
    group: 'refresh-wave5a',
    sessionKey: 'w5a-grid-drag',
    output: 'form-builder/images/fb-grid-12-columns.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, EXPENSE_FB, {
        scheme: 'light',
        viewport: { width: 1440, height: 1000 },
        extraWaitMs: 900,
      });
      await closeAllDialogs(page);
      // Create a clean new section with 1 text field (6 cols wide) and drag its right border
      await page.locator('.fb-toolbox button:visible').filter({ hasText: /New Section/i }).first().click();
      await waitForAjax(page, 600);
      await page.locator('.fb-toolbox button:visible').filter({ hasText: /Text Field/i }).first().click();
      await waitForAjax(page, 700);
      const sec = page.locator('.fb-main-inner .xbl-fr-section:has(.fr-grid-td.fb-selected)').first();
      await sec.scrollIntoViewIfNeeded();
      const cell = sec.locator('.fr-grid-td.fb-selected').first();
      await cell.hover({ force: true });
      await page.waitForTimeout(300);
      const wall = page.locator('.fb-grid-dnd-wall-vertical .fb-grid-dnd-wall-handle:visible').first();
      const wBox = await wall.boundingBox();
      if (wBox) {
        const sx = wBox.x + wBox.width / 2;
        const sy = wBox.y + wBox.height / 2;
        await page.mouse.move(sx, sy);
        await page.mouse.down();
        for (let step = 1; step <= 6; step++) {
          await page.mouse.move(sx + step * 22, sy);
          await page.waitForTimeout(35);
        }
      }
      const res = await captureElement(page, sec, output, { padding: 14, scale, keepPng });
      await page.mouse.up();
      await waitForAjax(page, 400);
      return res;
    },
  },
  {
    id: 'w5a-grid-drag-horizontal-24',
    group: 'refresh-wave5a',
    sessionKey: 'w5a-grid-drag',
    output: 'form-builder/images/fb-grid-24-columns.webp',
    async run({ page, output, scale, keepPng }) {
      const sec = page.locator('.fb-main-inner .xbl-fr-section:has(.fr-grid-td.fb-selected)').first();
      const grid = sec.locator('.xbl-fr-grid').first();
      await grid.hover({ force: true });
      await page.waitForTimeout(300);
      // Open Grid Settings via .fb-container-edit-details and switch to 24 columns
      const gridSettingsBtn = page.locator('.fb-container-edit-details:visible').first();
      if (await gridSettingsBtn.count()) {
        await gridSettingsBtn.click({ force: true });
        await waitForAjax(page, 600);
        const dlg = page.locator('dialog[open]').last();
        const col24 = dlg.locator('label:visible').filter({ hasText: /^24$/ }).first();
        if (await col24.count()) {
          await col24.click();
          await waitForAjax(page, 300);
        }
        await dlg.locator('button:visible').filter({ hasText: /^Apply$/i }).last().click();
        await waitForAjax(page, 600);
      }
      const cell = sec.locator('.fr-grid-td:has(.xforms-input)').first();
      await cell.hover({ force: true });
      await page.waitForTimeout(300);
      const wall = page.locator('.fb-grid-dnd-wall-vertical .fb-grid-dnd-wall-handle:visible').first();
      const wBox = await wall.boundingBox();
      if (wBox) {
        const sx = wBox.x + wBox.width / 2;
        const sy = wBox.y + wBox.height / 2;
        await page.mouse.move(sx, sy);
        await page.mouse.down();
        for (let step = 1; step <= 6; step++) {
          await page.mouse.move(sx + step * 14, sy);
          await page.waitForTimeout(35);
        }
      }
      const res = await captureElement(page, sec, output, { padding: 14, scale, keepPng });
      await page.mouse.up();
      await waitForAjax(page, 400);
      return res;
    },
  },
  {
    id: 'w5a-grid-drag-vertical',
    group: 'refresh-wave5a',
    sessionKey: 'w5a-grid-drag',
    output: 'form-builder/images/fb-grid-drag-vertical.webp',
    async run({ page, output, scale, keepPng }) {
      const sec = page.locator('.fb-main-inner .xbl-fr-section:has(.fr-grid-td.fb-selected)').first();
      const cell = sec.locator('.fr-grid-td:has(.xforms-input)').first();
      // Hover cell so left row toolbar appears, click Insert Row Below
      await cell.hover({ force: true });
      await page.waitForTimeout(300);
      const insertBelow = page.locator('.fb-grid-row-insert-below:visible, .fb-row-insert-below:visible, .fb-grid-row-icons i:visible').last();
      if (await insertBelow.count()) {
        await insertBelow.click({ force: true });
        await waitForAjax(page, 500);
      }
      // Move near the bottom border of the cell so the horizontal wall handle appears; if not, expand cell vertically
      const cBox = await cell.boundingBox();
      if (cBox) {
        await page.mouse.move(cBox.x + cBox.width / 2, cBox.y + cBox.height - 4);
        await page.waitForTimeout(400);
      }
      const hWall = page.locator('.fb-grid-dnd-wall-horizontal .fb-grid-dnd-wall-handle:visible').first();
      if (await hWall.count()) {
        const wBox = await hWall.boundingBox();
        if (wBox) {
          const sx = wBox.x + wBox.width / 2;
          const sy = wBox.y + wBox.height / 2;
          await page.mouse.move(sx, sy);
          await page.mouse.down();
          for (let step = 1; step <= 6; step++) {
            await page.mouse.move(sx, sy + step * 12);
            await page.waitForTimeout(40);
          }
        }
      } else {
        // Fallback: click expand-down arrow on left cell toolbar so the 2-row cell span is clearly visible
        const expandDown = page.locator('.fb-cell-expand-down:visible, .fa-arrow-down:visible').first();
        if (await expandDown.count()) {
          await expandDown.click({ force: true });
          await waitForAjax(page, 400);
        }
      }
      const res = await captureElement(page, sec, output, { padding: 14, scale, keepPng });
      await page.mouse.up();
      await waitForAjax(page, 300);
      return res;
    },
  },

  // =========================================================================
  // Item 4A: Validation types (form-builder/validation.md)
  // =========================================================================
  {
    id: 'w5a-validation-required-formula',
    group: 'refresh-wave5a',
    sessionKey: 'w5a-val-dlg',
    output: 'form-builder/images/fb-validation-required-formula.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      // Open validation-and-alerts demo form on "Verified Rollback Plan" (already has required="$risk-level = 'critical'")
      await gotoOrbeon(page, baseUrl, '/fr/orbeon/builder/edit/cc54139a78ad4d0eb356100ef6f123ff967cf260', {
        scheme: 'light',
        viewport: { width: 1440, height: 1000 },
        extraWaitMs: 900,
      });
      await closeAllDialogs(page);
      const cell = page.locator('.fb-main-inner .fr-grid-td:has([id*="rollback-plan-control"])').first();
      await cell.scrollIntoViewIfNeeded();
      await cell.hover({ force: true });
      await page.waitForTimeout(300);
      await page.locator('.fb-control-edit-details:visible').first().click();
      await waitForAjax(page, 600);
      const dlg = page.locator('dialog[open]').last();
      const valTab = dlg.locator('.nav-tabs a:visible, .nav-tabs button:visible').filter({ hasText: /Validations and Alerts/i }).first();
      await valTab.click();
      await waitForAjax(page, 600);
      await blurAndClearHover(page);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'w5a-validation-whitespace',
    group: 'refresh-wave5a',
    sessionKey: 'w5a-val-dlg',
    output: 'form-builder/images/fb-validation-whitespace.webp',
    async run({ page, output, scale, keepPng }) {
      const dlg = page.locator('dialog[open]').last();
      const wsLabel = dlg.locator('label:visible').filter({ hasText: /Trim leading and trailing spaces/i }).first();
      await blurAndClearHover(page);
      return captureElement(page, wsLabel, output, { padding: 12, scale, keepPng });
    },
  },
  {
    id: 'w5a-validation-min-max',
    group: 'refresh-wave5a',
    sessionKey: 'w5a-val-dlg',
    output: 'form-builder/images/fb-validation-min-max.webp',
    async run({ page, output, scale, keepPng }) {
      const dlg = page.locator('dialog[open]').last();
      const valGrid = dlg.locator('[id*="validations-grid"]').first();
      // Switch Required back to No
      const reqNo = valGrid.locator('label:visible').filter({ hasText: /^No$/i }).first();
      if (await reqNo.count()) {
        await reqNo.click();
        await waitForAjax(page, 350);
      }
      // Row 3 already exists (Formula); add 1 more row so we have row 3 = Maximum Length, row 4 = Minimum Length
      const addBtn = valGrid.locator('button.fr-grid-add:visible, .fr-grid-add button:visible, .fr-grid-repeat-add button:visible, button:has(.fa-plus):visible, a:has(.fa-plus):visible').first();
      if (await addBtn.count()) {
        await addBtn.click({ force: true });
        await waitForAjax(page, 450);
      }
      const typeSelects = valGrid.locator('select[id*="fb-validation-type-control"]:visible');
      const count = await typeSelects.count();
      if (count >= 4) {
        const s1 = typeSelects.nth(count - 2);
        const maxVal = await s1.evaluate((sel) => Array.from(sel.options).find((o) => /Maximum Length/i.test(o.textContent || ''))?.value || null);
        if (maxVal) {
          await s1.selectOption(maxVal);
          await waitForAjax(page, 450);
        }
        const s2 = typeSelects.nth(count - 1);
        const minVal = await s2.evaluate((sel) => Array.from(sel.options).find((o) => /Minimum Length/i.test(o.textContent || ''))?.value || null);
        if (minVal) {
          await s2.selectOption(minVal);
          await waitForAjax(page, 450);
        }
        const rows = valGrid.locator('.fr-grid-tr:visible, tbody tr:visible');
        const rCount = await rows.count();
        if (rCount >= 2) {
          const row1 = rows.nth(rCount - 2);
          const row2 = rows.nth(rCount - 1);
          const r1Num = row1.locator('input[type="text"]:visible').first();
          if (await r1Num.count()) await r1Num.fill('140');
          const r1Cb = row1.locator('input[type="checkbox"]:visible').last();
          if (await r1Cb.count() && (await r1Cb.isChecked())) {
            await r1Cb.uncheck({ force: true });
            await waitForAjax(page, 300);
            const r1Alert = row1.locator('input[type="text"]:visible').last();
            if (await r1Alert.count()) await r1Alert.fill('At most 140 characters are allowed');
          }
          const r2Num = row2.locator('input[type="text"]:visible').first();
          if (await r2Num.count()) await r2Num.fill('10');
          const r2Cb = row2.locator('input[type="checkbox"]:visible').last();
          if (await r2Cb.count() && (await r2Cb.isChecked())) {
            await r2Cb.uncheck({ force: true });
            await waitForAjax(page, 300);
            const r2Alert = row2.locator('input[type="text"]:visible').last();
            if (await r2Alert.count()) await r2Alert.fill('At least 10 characters are required');
          }
          await waitForAjax(page, 300);
        }
      }
      await blurAndClearHover(page);
      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },
  {
    id: 'w5a-validation-alerts-runtime',
    group: 'refresh-wave5a',
    sessionKey: 'w5a-val-runtime',
    output: 'form-runner/images/fr-validation-alerts.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, VALIDATION_NEW, {
        scheme: 'light',
        viewport: { width: 1280, height: 950 },
        extraWaitMs: 900,
      });
      // Clear Change Request Title, then click Review so Error (red), Warning (amber), and Info (blue) all appear together!
      const sec1 = page.locator('.xbl-fr-section:visible').first();
      const titleInp = sec1.locator('input[type="text"]:visible').first();
      if (await titleInp.count()) {
        await titleInp.fill('');
        await titleInp.blur();
        await waitForAjax(page, 400);
      }
      const reviewBtn = page.locator('.fr-buttons button:visible').filter({ hasText: /Review|Save|Check/i }).last();
      if (await reviewBtn.count()) {
        await reviewBtn.click();
        await waitForAjax(page, 600);
        await closeAllDialogs(page);
      }
      await blurAndClearHover(page);
      return captureElement(page, sec1, output, { padding: 14, scale, keepPng });
    },
  },
  {
    id: 'w5a-validation-excluded-dates',
    group: 'refresh-wave5a',
    sessionKey: 'w5a-val-runtime',
    output: 'form-builder/images/fb-validation-excluded-dates.webp',
    async run({ page, output, scale, keepPng }) {
      const sec4 = page.locator('.xbl-fr-section:visible').filter({ hasText: /Excluded Blackout Dates/i }).first();
      await sec4.scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      const dateCtrl = sec4.locator('.xbl-fr-date:visible').first();
      const calBtn = dateCtrl.locator('.add-on, button, .input-append span').last();
      await calBtn.click({ force: true });
      await waitForAjax(page, 500);
      const picker = page.locator('.datepicker-dropdown:visible, .datepicker:visible').first();
      if (await picker.count()) {
        const res = await captureElement(page, picker, output, { padding: 0, scale, keepPng });
        await page.keyboard.press('Escape');
        return res;
      }
      return captureElement(page, dateCtrl, output, { padding: 10, scale, keepPng });
    },
  },

  // =========================================================================
  // Item 4B: Publishing Versioning (form-builder/publishing.md)
  // =========================================================================
  {
    id: 'w5a-publish-version-next',
    group: 'refresh-wave5a',
    sessionKey: 'w5a-publish',
    output: 'form-builder/images/fb-publish-version-next.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, INVOICE_FB, {
        scheme: 'light',
        viewport: { width: 1280, height: 900 },
        extraWaitMs: 900,
      });
      await closeAllDialogs(page);
      await page.locator('.fr-buttons button:visible').filter({ hasText: /\bPublish\b/i }).first().click();
      await waitForAjax(page, 600);
      const dlg = page.locator('dialog[open]').last();
      await dlg.waitFor({ state: 'visible', timeout: 10000 });
      const verSel = dlg.locator('select:visible').first();
      const nextVal = await verSel.evaluate((s) => Array.from(s.options).find((o) => /create a new/i.test(o.textContent || ''))?.value || null);
      if (nextVal) {
        await verSel.selectOption(nextVal);
        await waitForAjax(page, 400);
      }
      await blurAndClearHover(page);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'w5a-publish-version-overwrite',
    group: 'refresh-wave5a',
    sessionKey: 'w5a-publish',
    output: 'form-builder/images/fb-publish-version-overwrite.webp',
    async run({ page, output, scale, keepPng }) {
      const dlg = page.locator('dialog[open]').last();
      const verSel = dlg.locator('select:visible').first();
      const ovVal = await verSel.evaluate((s) => Array.from(s.options).find((o) => /write over/i.test(o.textContent || ''))?.value || null);
      if (ovVal) {
        await verSel.selectOption(ovVal);
        await waitForAjax(page, 400);
      }
      await blurAndClearHover(page);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'w5a-publish-comment',
    group: 'refresh-wave5a',
    sessionKey: 'w5a-publish',
    output: 'form-builder/images/fb-publish-comment.webp',
    async run({ page, output, scale, keepPng }) {
      const dlg = page.locator('dialog[open]').last();
      const verSel = dlg.locator('select:visible').first();
      const nextVal = await verSel.evaluate((s) => Array.from(s.options).find((o) => /create a new/i.test(o.textContent || ''))?.value || null);
      if (nextVal) {
        await verSel.selectOption(nextVal);
        await waitForAjax(page, 300);
      }
      const commentTa = dlg.locator('textarea:visible').first();
      if (await commentTa.count()) {
        await commentTa.fill('Added currency formatting and automatic line-item tax calculation.');
        await waitForAjax(page, 250);
      }
      await blurAndClearHover(page);
      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },

  // =========================================================================
  // Item 4C: Cut, copy and paste of grids & sections + Control Names merge dialog
  // =========================================================================
  {
    id: 'w5a-cut-copy-grids-sections',
    group: 'refresh-wave5a',
    sessionKey: 'w5a-ccp',
    output: 'form-builder/images/fb-cut-copy-grids-sections.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, BOOKSHELF_FB, {
        scheme: 'light',
        viewport: { width: 1440, height: 1000 },
        extraWaitMs: 900,
      });
      await closeAllDialogs(page);
      const sec = page.locator('.fb-main-inner .xbl-fr-section').first();
      await sec.scrollIntoViewIfNeeded();
      const secHeader = sec.locator('.fr-section-title, .fb-section-label').first();
      await secHeader.hover({ force: true });
      await page.waitForTimeout(350);
      return captureElement(page, sec, output, {
        paddingTop: 14,
        paddingRight: 20,
        paddingBottom: 14,
        paddingLeft: 56,
        maxHeight: 300,
        scale,
        keepPng,
      });
    },
  },
  {
    id: 'w5a-control-names-merge',
    group: 'refresh-wave5a',
    sessionKey: 'w5a-ccp',
    output: 'form-builder/images/fb-control-names-merge.webp',
    async run({ page, output, scale, keepPng }) {
      // Hover first section header, click .fb-container-copy, then click Paste in toolbox -> opens Control Names conflict dialog!
      const secHdr = page.locator('.fb-main-inner .xbl-fr-section .fr-section-title, .fb-main-inner .xbl-fr-section .fb-section-label').first();
      await secHdr.hover({ force: true });
      await page.waitForTimeout(350);
      await page.locator('.fb-container-copy:visible').first().click({ force: true });
      await waitForAjax(page, 700);
      const pasteBtn = page.locator('[id*="paste-trigger"] button:visible, button[id*="paste-trigger"]:visible').first();
      await pasteBtn.click({ force: true });
      await waitForAjax(page, 800);
      const dlg = page.locator('dialog[open]').last();
      await dlg.waitFor({ state: 'visible', timeout: 10000 });
      await blurAndClearHover(page);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'w5a-control-names-merge-prefix',
    group: 'refresh-wave5a',
    sessionKey: 'w5a-ccp',
    output: 'form-builder/images/fb-control-names-merge-prefix.webp',
    async run({ page, output, scale, keepPng }) {
      const dlg = page.locator('dialog[open]').last();
      const prefixInp = dlg.locator('input[type="text"]:visible').first();
      if (await prefixInp.count()) {
        await prefixInp.fill('copy-');
        await waitForAjax(page, 500);
      }
      await blurAndClearHover(page);
      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },

  // =========================================================================
  // Item 4D: Short Labels in Wizard View (section-settings.md)
  // =========================================================================
  {
    id: 'w5a-short-label-step1',
    group: 'refresh-wave5a',
    sessionKey: 'w5a-short-label',
    output: 'form-builder/images/fb-section-short-label-runtime-1.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await loadFixtureIntoFb(page, baseUrl, SHORT_LABEL_FIXTURE, { viewport: { width: 1280, height: 800 } });
      const res = await captureFromTestWeb(page, '.xbl-fr-wizard', output, { scale, keepPng, pad: 10 });
      return { output: res.output, width: res.width, height: res.height };
    },
  },
  {
    id: 'w5a-short-label-step2',
    group: 'refresh-wave5a',
    sessionKey: 'w5a-short-label',
    output: 'form-builder/images/fb-section-short-label-runtime-2.webp',
    async run({ page, output, scale, keepPng }) {
      const testDlg = page.locator('dialog[open]').last();
      const frame = testDlg.frameLocator('iframe').first();
      await frame.locator('.fr-wizard-next button:visible, .fr-wizard-toc button:visible').last().click();
      await page.waitForTimeout(700);
      await frame.locator('body').evaluate(() => document.activeElement?.blur?.());
      await page.waitForTimeout(200);
      const wiz = frame.locator('.xbl-fr-wizard').first();
      const targetBox = await wiz.boundingBox();
      fs.mkdirSync(TMP_DIR, { recursive: true });
      const absOut = path.resolve(DOC_ROOT, output);
      const rawPng = path.join(TMP_DIR, `${path.basename(absOut, '.webp')}.raw.png`);
      const pad = 10;
      const vp = page.viewportSize() || { width: 1280, height: 800 };
      const x = Math.max(0, Math.floor(targetBox.x - pad));
      const y = Math.max(0, Math.floor(targetBox.y - pad));
      const w = Math.min(Math.ceil(targetBox.width + pad * 2), vp.width - x);
      const h = Math.min(Math.ceil(targetBox.height + pad * 2), vp.height - y);
      await page.screenshot({ path: rawPng, clip: { x, y, width: w, height: h }, animations: 'disabled' });
      execFileSync('python3', [POSTPROCESS_PY, '--input', rawPng, '--output', absOut, '--mode', 'standard', '--scale', String(scale || 2)], { stdio: 'inherit' });
      if (!keepPng && fs.existsSync(rawPng)) fs.unlinkSync(rawPng);
      const dims = execFileSync('python3', ['-c', `from PIL import Image; im=Image.open("${absOut}"); print(f"{im.width}x{im.height}")`], { encoding: 'utf8' }).trim();
      const [width, height] = dims.split('x').map(Number);
      await closeAllDialogs(page);
      return { output: absOut, width, height };
    },
  },

  // =========================================================================
  // Item 6: Repeat Settings (form-builder/repeat-settings.md)
  // =========================================================================
  {
    id: 'w5a-repeat-disallow-user',
    group: 'refresh-wave5a',
    sessionKey: 'w5a-repeat-dlg',
    output: 'form-builder/images/fb-repeat-settings-disallow-user.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, REPEATED_GRIDS_FB, {
        scheme: 'light',
        viewport: { width: 1440, height: 1050 },
        extraWaitMs: 900,
      });
      await closeAllDialogs(page);
      const grid = page.locator('.fb-main-inner .xbl-fr-grid').first();
      await grid.scrollIntoViewIfNeeded();
      await grid.hover({ force: true });
      await page.waitForTimeout(350);
      await page.locator('.fb-container-edit-details:visible').first().click({ force: true });
      await waitForAjax(page, 600);
      const dlg = page.locator('dialog[open]').last();
      await dlg.waitFor({ state: 'visible', timeout: 10000 });
      await dlg.locator('.nav-tabs a:visible, .nav-tabs button:visible').filter({ hasText: /Repeated Content/i }).first().click();
      await waitForAjax(page, 400);
      const allowCb = dlg.locator('label:has-text("Allow the user") input[type="checkbox"], [id*="user-can-add-remove"] input[type="checkbox"]').first();
      if (await allowCb.count() && (await allowCb.isChecked())) {
        await allowCb.uncheck({ force: true });
        await waitForAjax(page, 400);
      }
      await blurAndClearHover(page);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'w5a-repeat-show-number',
    group: 'refresh-wave5a',
    sessionKey: 'w5a-repeat-dlg',
    output: 'form-builder/images/fb-repeat-settings-show-number.webp',
    async run({ page, output, scale, keepPng }) {
      const dlg = page.locator('dialog[open]').last();
      const allowCb = dlg.locator('label:has-text("Allow the user") input[type="checkbox"], [id*="user-can-add-remove"] input[type="checkbox"]').first();
      if (await allowCb.count() && !(await allowCb.isChecked())) {
        await allowCb.check({ force: true });
        await waitForAjax(page, 400);
      }
      const numCb = dlg.locator('label:has-text("Show repetition number") input[type="checkbox"], [id*="number-rows"] input[type="checkbox"]').first();
      if (await numCb.count() && !(await numCb.isChecked())) {
        await numCb.check({ force: true });
        await waitForAjax(page, 300);
      }
      await blurAndClearHover(page);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'w5a-repeat-max-formula',
    group: 'refresh-wave5a',
    sessionKey: 'w5a-repeat-dlg',
    output: 'form-builder/images/fb-repeat-settings-max-formula.webp',
    async run({ page, output, scale, keepPng }) {
      const dlg = page.locator('dialog[open]').last();
      const maxOther = dlg.locator('[id*="max-repeat"] label:visible').filter({ hasText: /^Other$/i }).first();
      if (await maxOther.count()) {
        await maxOther.click();
        await waitForAjax(page, 500);
        const maxInp = dlg.locator('input[type="text"][id*="max-repeat"]:visible, input[type="text"]:visible:not([disabled]):not([readonly])').first();
        if (await maxInp.count()) {
          await maxInp.click();
          await page.keyboard.press('Meta+A');
          await page.keyboard.press('Backspace');
          await page.keyboard.type('if (year-from-date(current-date()) >= 2026) then 10 else 5');
          await page.keyboard.press('Tab');
          await waitForAjax(page, 500);
        }
      }
      await blurAndClearHover(page);
      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },
  {
    id: 'w5a-repeat-number-runtime',
    group: 'refresh-wave5a',
    output: 'form-builder/images/fb-repeat-number-runtime.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      // Enable number-rows="true" on the presenters fixture and preview in Test Web
      const xml = fs.readFileSync(PRESENTERS_FIXTURE, 'utf8').replace('id="full-single-grid-grid"', 'id="full-single-grid-grid" number-rows="true"');
      await gotoOrbeon(page, baseUrl, EXPENSE_FB, { scheme: 'light', viewport: { width: 1280, height: 950 }, extraWaitMs: 900 });
      await closeAllDialogs(page);
      await page.locator('.fb-toolbox .nav-tabs a, .fb-toolbox .nav-tabs button').filter({ hasText: /^Advanced$/i }).first().click();
      await waitForAjax(page, 300);
      await page.locator('.fb-toolbox button:visible').filter({ hasText: /Edit Source/i }).first().click();
      await waitForAjax(page, 600);
      const srcDlg = page.locator('dialog[open]').last();
      await srcDlg.waitFor({ state: 'visible', timeout: 10000 });
      await page.waitForTimeout(300);
      await srcDlg.evaluate((el, content) => {
        const cm = el.querySelector('.CodeMirror')?.CodeMirror;
        if (cm) {
          const lastLine = cm.lastLine();
          cm.replaceRange(content, { line: 0, ch: 0 }, { line: lastLine, ch: cm.getLine(lastLine).length }, '+input');
          cm.getInputField().blur();
        }
      }, xml);
      await waitForAjax(page, 500);
      await srcDlg.locator('button:visible').filter({ hasText: /^Apply$/i }).last().click();
      await waitForAjax(page, 1200);
      const res = await captureFromTestWeb(page, '.xbl-fr-grid', output, { scale, keepPng, pad: 12 });
      await closeAllDialogs(page);
      return { output: res.output, width: res.width, height: res.height };
    },
  },

  // =========================================================================
  // Item 7: Creating a repeated grid (form-builder/repeated-grids.md)
  // =========================================================================
  {
    id: 'w5a-repeated-grid-single',
    group: 'refresh-wave5a',
    sessionKey: 'w5a-presenters-fb',
    output: 'form-builder/images/fb-repeated-grid-single.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await loadFixtureIntoFb(page, baseUrl, PRESENTERS_FIXTURE, { viewport: { width: 1440, height: 1000 } });
      const grid1 = page.locator('.fb-main-inner .xbl-fr-grid').nth(0);
      await grid1.scrollIntoViewIfNeeded();
      await grid1.hover({ force: true });
      await page.waitForTimeout(300);
      return captureElement(page, grid1, output, {
        paddingTop: 20,
        paddingRight: 20,
        paddingBottom: 16,
        paddingLeft: 56,
        scale,
        keepPng,
      });
    },
  },
  {
    id: 'w5a-repeated-grid-multiple',
    group: 'refresh-wave5a',
    sessionKey: 'w5a-presenters-fb',
    output: 'form-builder/images/fb-repeated-grid-multiple.webp',
    async run({ page, output, scale, keepPng }) {
      const grid2 = page.locator('.fb-main-inner .xbl-fr-grid').nth(1);
      await grid2.scrollIntoViewIfNeeded();
      await grid2.hover({ force: true });
      await page.waitForTimeout(300);
      return captureElement(page, grid2, output, {
        paddingTop: 20,
        paddingRight: 20,
        paddingBottom: 16,
        paddingLeft: 56,
        scale,
        keepPng,
      });
    },
  },
  {
    id: 'w5a-repeated-grids-view',
    group: 'refresh-wave5a',
    output: 'form-runner/images/fr-repeated-grids-view.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      // Load presenters fixture with readonly="true()" on the form bind so both repeated grids render in clean readonly/review mode
      const xml = fs.readFileSync(PRESENTERS_FIXTURE, 'utf8').replace(
        '<xf:bind id="fr-form-binds" ref="instance(\'fr-form-instance\')">',
        '<xf:bind id="fr-form-binds" ref="instance(\'fr-form-instance\')" readonly="true()">'
      );
      await gotoOrbeon(page, baseUrl, EXPENSE_FB, { scheme: 'light', viewport: { width: 1280, height: 1150 }, extraWaitMs: 900 });
      await closeAllDialogs(page);
      await page.locator('.fb-toolbox .nav-tabs a, .fb-toolbox .nav-tabs button').filter({ hasText: /^Advanced$/i }).first().click();
      await waitForAjax(page, 300);
      await page.locator('.fb-toolbox button:visible').filter({ hasText: /Edit Source/i }).first().click();
      await waitForAjax(page, 600);
      const srcDlg = page.locator('dialog[open]').last();
      await srcDlg.waitFor({ state: 'visible', timeout: 10000 });
      await page.waitForTimeout(300);
      await srcDlg.evaluate((el, content) => {
        const cm = el.querySelector('.CodeMirror')?.CodeMirror;
        if (cm) {
          const lastLine = cm.lastLine();
          cm.replaceRange(content, { line: 0, ch: 0 }, { line: lastLine, ch: cm.getLine(lastLine).length }, '+input');
          cm.getInputField().blur();
        }
      }, xml);
      await waitForAjax(page, 500);
      await srcDlg.locator('button:visible').filter({ hasText: /^Apply$/i }).last().click();
      await waitForAjax(page, 1200);
      // Capture ONLY the first two repeated grids (single-row + multi-row) cleanly inside the iframe
      const testWebBtn = page.locator('.fr-buttons .fr-test-button button:visible, .fr-buttons button.fr-test-button:visible').first();
      await testWebBtn.click();
      await waitForAjax(page, 1000);
      const testDlg = page.locator('dialog[open]').last();
      const frame = testDlg.frameLocator('iframe').first();
      const g0 = frame.locator('.xbl-fr-grid').nth(0);
      const g1 = frame.locator('.xbl-fr-grid').nth(1);
      await g1.waitFor({ state: 'visible', timeout: 15000 });
      await page.waitForTimeout(600);
      await frame.locator('body').evaluate(() => document.activeElement?.blur?.());
      await page.waitForTimeout(200);
      const b0 = await g0.boundingBox();
      const b1 = await g1.boundingBox();
      fs.mkdirSync(TMP_DIR, { recursive: true });
      const absOut = path.resolve(DOC_ROOT, output);
      const rawPng = path.join(TMP_DIR, `${path.basename(absOut, '.webp')}.raw.png`);
      const pad = 12;
      const vp = page.viewportSize() || { width: 1280, height: 1150 };
      const x = Math.max(0, Math.floor(Math.min(b0.x, b1.x) - pad));
      const y = Math.max(0, Math.floor(Math.min(b0.y, b1.y) - pad));
      const maxX = Math.max(b0.x + b0.width, b1.x + b1.width);
      const maxY = Math.max(b0.y + b0.height, b1.y + b1.height);
      const w = Math.min(Math.ceil(maxX - x + pad), vp.width - x);
      const h = Math.min(Math.ceil(maxY - y + pad), vp.height - y);
      await page.screenshot({ path: rawPng, clip: { x, y, width: w, height: h }, animations: 'disabled' });
      execFileSync('python3', [POSTPROCESS_PY, '--input', rawPng, '--output', absOut, '--mode', 'standard', '--scale', String(scale || 2)], { stdio: 'inherit' });
      if (!keepPng && fs.existsSync(rawPng)) fs.unlinkSync(rawPng);
      const dims = execFileSync('python3', ['-c', `from PIL import Image; im=Image.open("${absOut}"); print(f"{im.width}x{im.height}")`], { encoding: 'utf8' }).trim();
      const [width, height] = dims.split('x').map(Number);
      await closeAllDialogs(page);
      return { output: absOut, width, height };
    },
  },

  // =========================================================================
  // Item 8: Examples of formulas (form-builder/formulas-examples.md)
  // =========================================================================
  {
    id: 'w5a-examples-of-formulas',
    group: 'refresh-wave5a',
    output: 'form-builder/images/fb-examples-of-formulas.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, FORMULAS_NEW, {
        scheme: 'light',
        viewport: { width: 1280, height: 1020 },
        extraWaitMs: 900,
      });
      await blurAndClearHover(page);
      return capturePage(page, output, { width: 1280, height: 1020, scale, keepPng });
    },
  },
];
