import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { gotoOrbeon, capturePage, captureElement, captureUnion, captureDialog, waitForAjax, TMP_DIR, DOC_ROOT } from '../lib/capture.mjs';

const POSTPROCESS_PY = path.resolve(DOC_ROOT, 'tools/screenshots/lib/postprocess.py');

const BOOKSHELF_SUMMARY = '/fr/orbeon-demos/bookshelf/summary';
const ADMIN_PAGE = '/fr/admin';
const WIZARD_NEW = '/fr/orbeon-features/wizard-and-navigation/new';
const EXPENSE_NEW = '/fr/orbeon-demos/expense-report/new';
const INVOICE_EDIT = '/fr/orbeon-demos/invoice/edit/d01dd9fa13ff9ffc972826b4f4f5070eda0de76b';
const W9_FB = '/fr/orbeon/builder/edit/b9d842b71560cf9278422f88a32bfaf7419a7b01';
const EXPENSE_FB = '/fr/orbeon/builder/edit/9de81c414b44318ef24b08acc6554a75c8282013';
const LOGIN_PAGE = '/fr/login';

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

async function ensureBookshelfSummary(page, baseUrl, { forceReload = false } = {}) {
  if (forceReload || !page.url().includes(BOOKSHELF_SUMMARY) || !page.url().includes('fr-color-scheme=light')) {
    await gotoOrbeon(page, baseUrl, BOOKSHELF_SUMMARY, {
      scheme: 'light',
      viewport: { width: 1440, height: 900 },
      extraWaitMs: 900,
    });
  }
  await closeAllDialogs(page);
}

async function ensureAdminPage(page, baseUrl, { forceReload = false } = {}) {
  if (forceReload || !page.url().includes(ADMIN_PAGE) || !page.url().includes('fr-color-scheme=light')) {
    await gotoOrbeon(page, baseUrl, ADMIN_PAGE, {
      scheme: 'light',
      viewport: { width: 1440, height: 900 },
      extraWaitMs: 900,
    });
  }
  await closeAllDialogs(page);
}

async function openFbAdvancedDialog(page, baseUrl, relPath, buttonRegex, { forceReload = false } = {}) {
  if (forceReload || !page.url().includes(relPath) || !page.url().includes('fr-color-scheme=light')) {
    await gotoOrbeon(page, baseUrl, relPath, {
      scheme: 'light',
      viewport: { width: 1440, height: 950 },
      extraWaitMs: 900,
    });
  }
  await closeAllDialogs(page);
  const advTab = page.locator('.fb-toolbox .nav-tabs a, .fb-toolbox .nav-tabs button').filter({ hasText: /^Advanced$/i }).first();
  if (await advTab.count()) {
    await advTab.click();
    await waitForAjax(page, 300);
  }
  await page.locator('.fb-toolbox button:visible').filter({ hasText: buttonRegex }).first().click();
  await waitForAjax(page, 600);
  const dlg = page.locator('dialog[open]').last();
  await dlg.waitFor({ state: 'visible', timeout: 10000 });
  return dlg;
}

export const shots = [
  // =========================================================================
  // 1. Summary Page & Summary Excel Export (summary-page.md, summary-page-export.md)
  // =========================================================================
  {
    id: 'fr-ref-summary-sorting',
    group: 'refresh-form-runner-features',
    sessionKey: 'fr-w3-bookshelf',
    output: 'form-runner/images/fr-summary-sorting.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureBookshelfSummary(page, baseUrl, { forceReload: true });
      await blurAndClearHover(page);
      const table = page.locator('.fr-summary-table-div table, table.fr-grid-table, table').first();
      const box = await table.boundingBox();
      if (!box) throw new Error('Summary table not found');
      // Capture header + first 5 rows across the first 4 columns (Checkbox, Created, Modified ▼, Title, Author)
      const clip = {
        x: Math.max(0, Math.floor(box.x) - 2),
        y: Math.max(0, Math.floor(box.y) - 2),
        width: Math.min(720, Math.ceil(box.width) + 4),
        height: Math.min(340, Math.ceil(box.height) + 4),
      };
      fs.mkdirSync(TMP_DIR, { recursive: true });
      const absOut = path.resolve(DOC_ROOT, output);
      fs.mkdirSync(path.dirname(absOut), { recursive: true });
      const rawPng = path.join(TMP_DIR, `${path.basename(absOut, '.webp')}.raw.png`);
      await page.screenshot({ path: rawPng, clip });
      execFileSync('python3', [POSTPROCESS_PY, '--input', rawPng, '--output', absOut, '--mode', 'standard', '--scale', String(scale || 2)], { stdio: 'inherit' });
      if (!keepPng && fs.existsSync(rawPng)) fs.unlinkSync(rawPng);
      const dims = execFileSync('python3', ['-c', `from PIL import Image; im=Image.open("${absOut}"); print(f"{im.width}x{im.height}")`], { encoding: 'utf8' }).trim();
      const [width, height] = dims.split('x').map(Number);
      return { output: absOut, width, height };
    },
  },
  {
    id: 'fr-ref-summary-bookshelf-search',
    group: 'refresh-form-runner-features',
    sessionKey: 'fr-w3-bookshelf',
    output: 'form-runner/images/fr-summary-bookshelf-search.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureBookshelfSummary(page, baseUrl);
      const showSearch = page.locator('button:visible').filter({ hasText: /Show Search Options/i }).first();
      if (await showSearch.count()) {
        await showSearch.click();
        await waitForAjax(page, 500);
      }
      await blurAndClearHover(page);
      return capturePage(page, output, { width: 1440, height: 860, scale, keepPng });
    },
  },
  {
    id: 'fr-ref-summary-excel-export',
    group: 'refresh-form-runner-features',
    sessionKey: 'fr-w3-bookshelf',
    output: 'form-runner/images/fr-summary-excel-export.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureBookshelfSummary(page, baseUrl, { forceReload: true });
      await blurAndClearHover(page);
      return capturePage(page, output, { width: 1440, height: 860, scale, keepPng });
    },
  },
  {
    id: 'fr-ref-summary-excel-export-dialog',
    group: 'refresh-form-runner-features',
    sessionKey: 'fr-w3-bookshelf',
    output: 'form-runner/images/fr-summary-excel-export-dialog.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureBookshelfSummary(page, baseUrl);
      const exportBtn = page.locator('button:visible').filter({ hasText: /Excel Export/i }).first();
      await exportBtn.click();
      await waitForAjax(page, 600);
      const dlg = page.locator('dialog[open]').last();
      await dlg.waitFor({ state: 'visible', timeout: 10000 });
      await blurAndClearHover(page);
      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },

  // =========================================================================
  // 2. Forms Admin, Zip Export & Purge (forms-admin-page.md, exporting-*, purging-*)
  // =========================================================================
  {
    id: 'fr-ref-admin-select-menu',
    group: 'refresh-form-runner-features',
    sessionKey: 'fr-w3-admin',
    output: 'form-runner/images/fr-admin-select-menu.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureAdminPage(page, baseUrl, { forceReload: true });
      const selectBtn = page.locator('button:visible').filter({ hasText: /Selected/i }).first();
      await selectBtn.click();
      await waitForAjax(page, 300);
      const menu = page.locator('.dropdown-menu:visible').first();
      await menu.waitFor({ state: 'visible', timeout: 5000 });
      const res = await captureUnion(page, [selectBtn, menu], output, { padding: 14, scale, keepPng });
      await page.keyboard.press('Escape');
      await waitForAjax(page, 200);
      return res;
    },
  },
  {
    id: 'fr-ref-admin-operation-menu',
    group: 'refresh-form-runner-features',
    sessionKey: 'fr-w3-admin',
    output: 'form-runner/images/fr-admin-operation-menu.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureAdminPage(page, baseUrl);
      // Select 1 form so both single-form operations (e.g. Pull into Form Builder) and bulk operations are enabled
      const cbs = page.locator('table input[type="checkbox"]:visible');
      if (!(await cbs.nth(0).isChecked())) {
        await cbs.nth(0).check();
        await waitForAjax(page, 250);
      }
      const opBtn = page.locator('button:visible').filter({ hasText: /Operation/i }).first();
      await opBtn.click();
      await waitForAjax(page, 300);
      const menu = page.locator('.dropdown-menu:visible').first();
      await menu.waitFor({ state: 'visible', timeout: 5000 });
      const res = await captureUnion(page, [opBtn, menu], output, { padding: 14, scale, keepPng });
      await page.keyboard.press('Escape');
      await waitForAjax(page, 200);
      return res;
    },
  },
  {
    id: 'fr-ref-admin-reindex-button',
    group: 'refresh-form-runner-features',
    sessionKey: 'fr-w3-admin',
    output: 'form-runner/images/fr-admin-reindex-button.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureAdminPage(page, baseUrl);
      const reindexBtn = page.locator('button:visible').filter({ hasText: /Reindex database/i }).first();
      const reloadBtn = page.locator('button:visible').filter({ hasText: /Reload properties/i }).first();
      await blurAndClearHover(page);
      return captureUnion(page, [reindexBtn, reloadBtn], output, { padding: 12, scale, keepPng });
    },
  },
  {
    id: 'fr-ref-export-selected',
    group: 'refresh-form-runner-features',
    sessionKey: 'fr-w3-admin',
    output: 'form-runner/images/fr-export-selected-forms.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureAdminPage(page, baseUrl);
      const cbs = page.locator('table input[type="checkbox"]:visible');
      for (let i = 0; i < 3; i++) {
        if (!(await cbs.nth(i).isChecked())) {
          await cbs.nth(i).check();
          await waitForAjax(page, 200);
        }
      }
      await page.locator('button:visible').filter({ hasText: /\bExport\b/i }).first().click();
      await waitForAjax(page, 600);
      const dlg = page.locator('dialog[open]').last();
      await dlg.waitFor({ state: 'visible', timeout: 10000 });
      await blurAndClearHover(page);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fr-ref-export-following',
    group: 'refresh-form-runner-features',
    sessionKey: 'fr-w3-admin',
    output: 'form-runner/images/fr-export-following-forms.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = page.locator('dialog[open]').last();
      const followingRadio = dlg.locator('label:visible').filter({ hasText: /Following forms/i }).first();
      await followingRadio.click();
      await waitForAjax(page, 400);
      const untilCb = dlg.locator('.xbl-fr-checkbox-input:has-text("Until") input[type="checkbox"]:visible, label:has-text("Until") input[type="checkbox"]:visible').first();
      if (await untilCb.count()) {
        await untilCb.check({ force: true });
        await waitForAjax(page, 300);
        const dateInputs = dlg.locator('input[placeholder*="YYYY"]:visible, .xbl-fr-date input:visible');
        if (await dateInputs.count()) {
          await dateInputs.last().fill('1/1/2026');
          await dateInputs.last().blur();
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
    id: 'fr-ref-purge-selected',
    group: 'refresh-form-runner-features',
    sessionKey: 'fr-w3-admin',
    output: 'form-runner/images/fr-purge-selected-forms.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureAdminPage(page, baseUrl);
      await page.locator('button:visible').filter({ hasText: /\bPurge\b/i }).first().click();
      await waitForAjax(page, 600);
      const dlg = page.locator('dialog[open]').last();
      await dlg.waitFor({ state: 'visible', timeout: 10000 });
      await blurAndClearHover(page);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fr-ref-purge-following',
    group: 'refresh-form-runner-features',
    sessionKey: 'fr-w3-admin',
    output: 'form-runner/images/fr-purge-following-forms.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = page.locator('dialog[open]').last();
      const followingRadio = dlg.locator('label:visible').filter({ hasText: /Following forms/i }).first();
      await followingRadio.click();
      await waitForAjax(page, 400);
      const revSelect = dlg.locator('select:visible').filter({ hasText: /Revision history only/i }).first();
      if (await revSelect.count()) {
        await revSelect.selectOption({ label: 'Revision history only' });
        await waitForAjax(page, 300);
      }
      const untilCb = dlg.locator('.xbl-fr-checkbox-input:has-text("Until") input[type="checkbox"]:visible, label:has-text("Until") input[type="checkbox"]:visible').first();
      if (await untilCb.count()) {
        await untilCb.check({ force: true });
        await waitForAjax(page, 300);
        const dateInputs = dlg.locator('input[placeholder*="YYYY"]:visible, .xbl-fr-date input:visible');
        if (await dateInputs.count()) {
          await dateInputs.last().fill('1/1/2026');
          await dateInputs.last().blur();
          await waitForAjax(page, 300);
        }
      }
      await blurAndClearHover(page);
      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },

  // =========================================================================
  // 3. Wizard View (wizard-view.md)
  // =========================================================================
  {
    id: 'fr-ref-wizard-buttons',
    group: 'refresh-form-runner-features',
    sessionKey: 'fr-w3-wizard',
    output: 'form-runner/images/fr-wizard-buttons.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, WIZARD_NEW, {
        scheme: 'light',
        viewport: { width: 1280, height: 820 },
        extraWaitMs: 900,
      });
      await blurAndClearHover(page);
      return capturePage(page, output, { width: 1280, height: 820, scale, keepPng });
    },
  },
  {
    id: 'fr-ref-wizard-validated',
    group: 'refresh-form-runner-features',
    sessionKey: 'fr-w3-wizard',
    output: 'form-runner/images/fr-wizard-validated.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      if (!page.url().includes(WIZARD_NEW)) {
        await gotoOrbeon(page, baseUrl, WIZARD_NEW, {
          scheme: 'light',
          viewport: { width: 1280, height: 860 },
          extraWaitMs: 900,
        });
      }
      // Click Next twice to reach Step 2.2 (Power, Fiber & Keynote Session)
      for (let i = 0; i < 2; i++) {
        await page.locator('button:visible').filter({ hasText: /\bNext\b/i }).first().click();
        await waitForAjax(page, 500);
      }
      // Clear Target Move-In Date so Section 2 turns Incomplete/Errors and shows validation alert
      const dateInput = page.locator('.xbl-fr-date input:visible').first();
      if (await dateInput.count()) {
        await dateInput.fill('');
        await dateInput.blur();
        await waitForAjax(page, 500);
      }
      await blurAndClearHover(page);
      return capturePage(page, output, { width: 1280, height: 860, scale, keepPng });
    },
  },
  {
    id: 'fr-ref-wizard-status',
    group: 'refresh-form-runner-features',
    sessionKey: 'fr-w3-wizard',
    output: 'form-runner/images/fr-wizard-status.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const toc = page.locator('.fr-wizard-toc').first();
      await toc.scrollIntoViewIfNeeded();
      await blurAndClearHover(page);
      return captureElement(page, toc, output, { padding: 10, scale, keepPng });
    },
  },

  // =========================================================================
  // 4. Responsive Design (responsive-design.md)
  // =========================================================================
  {
    id: 'fr-ref-responsive-desktop',
    group: 'refresh-form-runner-features',
    output: 'form-runner/images/fr-responsive-desktop.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, EXPENSE_NEW, {
        scheme: 'light',
        viewport: { width: 1080, height: 900 },
        extraWaitMs: 900,
      });
      const sec = page.locator('.xbl-fr-section').first();
      const inputs = sec.locator('input[type="text"]:visible');
      if (await inputs.count()) await inputs.nth(0).fill('Elena Rostova');
      if ((await inputs.count()) > 1) await inputs.nth(1).fill('Q2 Client Workshop in Zurich');
      await waitForAjax(page, 300);
      await blurAndClearHover(page);
      return captureElement(page, sec, output, { padding: 10, scale, keepPng });
    },
  },
  {
    id: 'fr-ref-responsive-mobile',
    group: 'refresh-form-runner-features',
    output: 'form-runner/images/fr-responsive-mobile.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, EXPENSE_NEW, {
        scheme: 'light',
        viewport: { width: 390, height: 900 },
        extraWaitMs: 900,
      });
      const sec = page.locator('.xbl-fr-section').first();
      const inputs = sec.locator('input[type="text"]:visible');
      if (await inputs.count()) await inputs.nth(0).fill('Elena Rostova');
      if ((await inputs.count()) > 1) await inputs.nth(1).fill('Q2 Client Workshop in Zurich');
      await waitForAjax(page, 300);
      await blurAndClearHover(page);
      return captureElement(page, sec, output, { padding: 8, scale, keepPng });
    },
  },

  // =========================================================================
  // 5. Automatic Calculations Dependencies (automatic-calculations-dependencies.md)
  // =========================================================================
  {
    id: 'fr-ref-calc-dependencies-grid',
    group: 'refresh-form-runner-features',
    output: 'form-runner/images/fr-calculations-dependencies-grid.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, INVOICE_EDIT, {
        scheme: 'light',
        viewport: { width: 1200, height: 1200 },
        extraWaitMs: 900,
      });
      const target = page.locator('.xbl-fr-section:has(.fr-repeat-table-grid, .fr-repeat)').first();
      await target.scrollIntoViewIfNeeded();
      await blurAndClearHover(page);
      return captureElement(page, target, output, { padding: 10, scale, keepPng });
    },
  },

  // =========================================================================
  // 6. PDF Templates & Access Control Dialogs + Login Page
  // =========================================================================
  {
    id: 'fr-ref-pdf-templates-dialog',
    group: 'refresh-form-runner-features',
    output: 'form-builder/images/fb-pdf-templates-dialog.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await openFbAdvancedDialog(page, baseUrl, EXPENSE_FB, /PDF Templates/i, { forceReload: true });
      const rows = [
        { file: 'standard-template-en.pdf', name: 'standard', langRegex: /^English/i },
        { file: 'standard-template-fr.pdf', name: 'standard', langRegex: /Fran/i },
        { file: 'advanced-template-en.pdf', name: 'advanced', langRegex: /^English/i },
        { file: 'advanced-template-fr.pdf', name: 'advanced', langRegex: /Fran/i },
      ];
      // Create valid minimal PDFs in TMP_DIR (~79 KB like the original)
      fs.mkdirSync(TMP_DIR, { recursive: true });
      const pad = '% ' + '0123456789abcdef'.repeat(4800) + '\n';
      const pdfBytes = Buffer.from(
        `%PDF-1.4\n${pad}1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj\n` +
        `2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj\n` +
        `3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >>endobj\n` +
        `xref\n0 4\n0000000000 65535 f \n0000000010 00000 n \n0000000060 00000 n \n0000000117 00000 n \n` +
        `trailer<< /Size 4 /Root 1 0 R >>\nstartxref\n190\n%%EOF\n`,
        'utf8',
      );
      const addBtn = dlg.locator('button[id*="fr-grid-add"]:visible').first();
      for (let i = 0; i < rows.length; i++) {
        if (i > 0) {
          await addBtn.click();
          await waitForAjax(page, 300);
        }
        const pdfPath = path.join(TMP_DIR, rows[i].file);
        fs.writeFileSync(pdfPath, pdfBytes);
        const fileInput = dlg.locator('input[type="file"][id*="pdf-upload-control"]').nth(i);
        await fileInput.setInputFiles(pdfPath);
        await waitForAjax(page, 500);
        const nameInput = dlg.locator('input[id*="attachment-name-control"]:visible').nth(i);
        await nameInput.fill(rows[i].name);
        const langSelect = dlg.locator('select[id*="attachment-language-control"]:visible').nth(i);
        const optValue = await langSelect.evaluate((sel, pattern) => {
          const re = new RegExp(pattern, 'i');
          const opt = Array.from(sel.options).find((o) => re.test(o.textContent || ''));
          return opt ? opt.value : null;
        }, rows[i].langRegex.source);
        if (optValue !== null) {
          await langSelect.selectOption(optValue);
        }
        await waitForAjax(page, 250);
      }
      await blurAndClearHover(page);
      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },
  {
    id: 'fr-ref-permissions-enable',
    group: 'refresh-form-runner-features',
    sessionKey: 'fr-w3-perms',
    output: 'form-builder/images/fb-permissions-enable.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await openFbAdvancedDialog(page, baseUrl, EXPENSE_FB, /Permissions/i, { forceReload: true });
      // Ensure "Enable permissions for this form" is unchecked
      const enableCb = dlg.locator('input[type="checkbox"]:visible').first();
      if (await enableCb.isChecked()) {
        await enableCb.uncheck({ force: true });
        await waitForAjax(page, 350);
      }
      await blurAndClearHover(page);
      return captureDialog(page, dlg, output, { scale, keepPng });
    },
  },
  {
    id: 'fr-ref-permissions-dialog',
    group: 'refresh-form-runner-features',
    sessionKey: 'fr-w3-perms',
    output: 'form-builder/images/fb-permissions-dialog.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      let dlg = page.locator('dialog[open]').last();
      if (!(await dlg.count())) {
        dlg = await openFbAdvancedDialog(page, baseUrl, EXPENSE_FB, /Permissions/i);
      }
      const enableCb = dlg.locator('input[type="checkbox"]:visible').first();
      if (!(await enableCb.isChecked())) {
        await enableCb.check({ force: true });
        await waitForAjax(page, 450);
      }
      // Configure: Anyone -> Create; Owner -> Update (implies Read); Group members -> Read; + clerk (Read, List) + admin (Update, Delete, List)
      const rows = dlg.locator('tr:has(input[type="checkbox"]), .fr-grid-tr:has(input[type="checkbox"])');
      // Row 0: Anyone (Create = checkbox 0)
      const anyoneCbs = rows.nth(0).locator('input[type="checkbox"]');
      if (await anyoneCbs.count()) await anyoneCbs.nth(0).check({ force: true });
      await waitForAjax(page, 250);
      // Owner row
      const ownerRow = dlg.locator('tr:has-text("Owner"), .fr-grid-tr:has-text("Owner")').first();
      if (await ownerRow.count()) {
        const ownerCbs = ownerRow.locator('input[type="checkbox"]');
        if ((await ownerCbs.count()) >= 2) await ownerCbs.nth(1).check({ force: true }); // Update (auto-checks Read)
        await waitForAjax(page, 250);
      }
      // Group members row
      const groupRow = dlg.locator('tr:has-text("Group members"), .fr-grid-tr:has-text("Group members")').first();
      if (await groupRow.count()) {
        const groupCbs = groupRow.locator('input[type="checkbox"]');
        if (await groupCbs.count()) await groupCbs.nth(0).check({ force: true }); // Read
        await waitForAjax(page, 250);
      }
      // Add role rows: clerk & admin
      const addRoleBtn = dlg.locator('button[id*="fr-grid-add"]:visible, .fr-grid-add button:visible, button:visible:has(.fa-plus-circle)').first();
      if (await addRoleBtn.count()) {
        await addRoleBtn.click();
        await waitForAjax(page, 300);
        const roleInputs = dlg.locator('input[type="text"]:visible');
        await roleInputs.last().fill('clerk');
        const clerkRow = roleInputs.last().locator('xpath=ancestor::tr[1]');
        if (await clerkRow.count()) {
          const cbs = clerkRow.locator('input[type="checkbox"]');
          if ((await cbs.count()) >= 5) {
            await cbs.nth(1).check({ force: true }); // Read
            await cbs.nth(4).check({ force: true }); // List
          }
        }
        await waitForAjax(page, 250);

        await addRoleBtn.click();
        await waitForAjax(page, 300);
        await roleInputs.last().fill('admin');
        const adminRow = roleInputs.last().locator('xpath=ancestor::tr[1]');
        if (await adminRow.count()) {
          const cbs = adminRow.locator('input[type="checkbox"]');
          if ((await cbs.count()) >= 5) {
            await cbs.nth(2).check({ force: true }); // Update
            await cbs.nth(3).check({ force: true }); // Delete
            await cbs.nth(4).check({ force: true }); // List
          }
        }
        await waitForAjax(page, 300);
      }
      await blurAndClearHover(page);
      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },
  {
    id: 'fr-ref-permissions-token',
    group: 'refresh-form-runner-features',
    output: 'form-runner/images/fr-dialog-permissions-token.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const dlg = await openFbAdvancedDialog(page, baseUrl, EXPENSE_FB, /Permissions/i, { forceReload: true });
      const enableCb = dlg.locator('input[type="checkbox"]:visible').first();
      if (!(await enableCb.isChecked())) {
        await enableCb.check({ force: true });
        await waitForAjax(page, 450);
      }
      // Anyone: Create + Update (implies Read)
      const anyoneRow = dlg.locator('tr:has-text("Anyone"), .fr-grid-tr:has-text("Anyone")').first();
      if (await anyoneRow.count()) {
        const cbs = anyoneRow.locator('input[type="checkbox"]');
        if ((await cbs.count()) >= 3) {
          await cbs.nth(0).check({ force: true }); // Create
          await cbs.nth(2).check({ force: true }); // Update (implies Read)
          await waitForAjax(page, 300);
        }
      }
      // Require token: Update (implies Read)
      const tokenRow = dlg.locator('tr:has-text("Require token"), .fr-grid-tr:has-text("Require token")').first();
      if (await tokenRow.count()) {
        const cbs = tokenRow.locator('input[type="checkbox"]');
        if (await cbs.count()) {
          await cbs.last().check({ force: true }); // Update token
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
    id: 'fr-ref-login-page',
    group: 'refresh-form-runner-features',
    output: 'form-runner/images/fr-login-page.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, LOGIN_PAGE, {
        scheme: 'light',
        viewport: { width: 1100, height: 340 },
        extraWaitMs: 700,
      });
      const userInp = page.locator('input[type="text"]:visible, input[name*="user"]:visible').first();
      if (await userInp.count()) await userInp.fill('alice@acme.org');
      const passInp = page.locator('input[type="password"]:visible').first();
      if (await passInp.count()) await passInp.fill('supersecretpw');
      await blurAndClearHover(page);
      return capturePage(page, output, { width: 1100, height: 340, scale, keepPng });
    },
  },
];
