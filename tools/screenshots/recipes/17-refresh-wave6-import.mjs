import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  gotoOrbeon,
  capturePage,
  waitForOrbeonReady,
  waitForAjax,
} from '../lib/capture.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ACME_CONTACT_XHTML = path.resolve(__dirname, '../fixtures/acme-contact.xhtml');
const ACME_XLSX_VALID = path.resolve(__dirname, '../fixtures/acme-contact.xlsx');
const ACME_XLSX_LARGE = path.resolve(__dirname, '../fixtures/acme-contact-large.xlsx');
const ACME_XLSX_INVALID = path.resolve(__dirname, '../fixtures/acme-contact-invalid.xlsx');
const ACME_XML_INVALID = path.resolve(__dirname, '../fixtures/acme-contact-invalid.xml');

const EXPENSE_FB = '/fr/orbeon/builder/edit/9de81c414b44318ef24b08acc6554a75c8282013';

const ADMIN_HEADERS = {
  'Orbeon-Username': 'alice',
  'Orbeon-Roles': 'orbeon-admin',
};

async function blurAndClearHover(page) {
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.mouse.move(5, 5);
  await page.waitForTimeout(200);
}

async function closeAllDialogs(page) {
  for (let i = 0; i < 4; i++) {
    const dlg = page.locator('dialog[open]').last();
    if (!(await dlg.count())) break;
    const cancel = dlg
      .locator('button:visible')
      .filter({ hasText: /^(Open explicitly saved document|Start Over|Cancel|Close|No|OK)$/i })
      .last();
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

async function publishXml(page, baseUrl, xml, { versionMode = 'new', comment = '' } = {}) {
  await gotoOrbeon(page, baseUrl, EXPENSE_FB, {
    scheme: 'light',
    viewport: { width: 1440, height: 1000 },
    extraWaitMs: 900,
  });
  await closeAllDialogs(page);

  await page.locator('.fb-toolbox .nav-tabs a, .fb-toolbox .nav-tabs button').filter({ hasText: /^Advanced$/i }).first().click();
  await waitForAjax(page, 350);
  await page.locator('.fb-toolbox button:visible').filter({ hasText: /Edit Source/i }).first().click();
  await waitForAjax(page, 700);
  const srcDlg = page.locator('dialog[open]').last();
  await srcDlg.waitFor({ state: 'visible', timeout: 10000 });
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
  await waitForAjax(page, 400);
  await srcDlg.locator('button:visible').filter({ hasText: /^Apply$/i }).last().click();
  await waitForAjax(page, 1200);

  const pubBtn = page.locator('.fr-buttons .fr-publish-button button:visible').first();
  await pubBtn.click();
  await waitForAjax(page, 800);
  const pubDlg = page.locator('dialog[open]').last();
  await pubDlg.waitFor({ state: 'visible', timeout: 10000 });

  if (versionMode === 'new') {
    const verSel = pubDlg.locator('select:visible').first();
    if ((await verSel.count()) && (await verSel.isEnabled())) {
      const opts = await verSel.locator('option').evaluateAll((els) =>
        els.map((e) => ({ value: e.value, label: e.textContent.trim() })),
      );
      const nextOpt = opts.find((o) => /new|next|2/i.test(o.label) || o.value === 'next');
      if (nextOpt) {
        await verSel.selectOption(nextOpt.value);
        await waitForAjax(page, 300);
      }
    }
  }
  if (comment) {
    const commentInp = pubDlg.locator('textarea:visible, input[type="text"]:visible').first();
    if (await commentInp.count()) {
      await commentInp.fill(comment);
      await waitForAjax(page, 250);
    }
  }

  const confirmPub = pubDlg.locator('button.btn-primary:visible, button:visible').filter({ hasText: /Publish/i }).last();
  await confirmPub.click();
  await waitForAjax(page, 2000);
  await closeAllDialogs(page);
}

async function dismissToasts(page) {
  const closeBtns = page.locator('.toast .btn-close:visible');
  const n = await closeBtns.count();
  for (let i = 0; i < n; i++) {
    await closeBtns.nth(i).click({ force: true }).catch(() => {});
  }
  if (n > 0) await page.waitForTimeout(250);
}

async function captureImportViewport(page, output, { width = 1360, height = 700, scale = 2, keepPng = false } = {}) {
  await blurAndClearHover(page);
  const contentHeight = await page.evaluate(() => {
    const buttons = document.querySelector('.fr-buttons');
    if (buttons) {
      const r = buttons.getBoundingClientRect();
      return Math.min(Math.max(540, Math.ceil(r.bottom + 28)), 1050);
    }
    return 700;
  });
  return capturePage(page, output, {
    width,
    height: Math.max(height, contentHeight),
    fullPage: false,
    scale,
    keepPng,
  });
}

export const shots = [
  {
    id: 'wave6-excel-xml-import-wizard',
    group: 'refresh-wave6-import',
    output: 'form-runner/images/fr-excel-import-summary.webp',
    description: 'All 11 Orbeon UI screenshots for the Excel and XML Import wizard',
    async run({ page, context, baseUrl, scale, keepPng }) {
      await context.setExtraHTTPHeaders(ADMIN_HEADERS);
      const baseXml = fs.readFileSync(ACME_CONTACT_XHTML, 'utf8');

      // Ensure acme/contact has v1 and v2 ("Improved Questions field")
      await publishXml(page, baseUrl, baseXml, { versionMode: 'new', comment: 'Initial release' });
      await publishXml(page, baseUrl, baseXml, { versionMode: 'new', comment: 'Improved Questions field' });

      // Create 1 saved record in acme/contact v2
      await gotoOrbeon(page, baseUrl, '/fr/acme/contact/new', {
        scheme: 'light',
        viewport: { width: 1360, height: 900 },
        extraWaitMs: 700,
      });
      await page.locator('[id*="first-name-control"] input:visible').first().fill('Alice');
      await page.locator('[id*="last-name-control"] input:visible').first().fill('Chen');
      await page.locator('[id*="email-control"] input:visible').first().fill('achen@example.com');
      await page.locator('[id*="order-number-control"] input:visible').first().fill('ORD-1001');
      const topicSel = page.locator('[id*="topic-control"] select:visible').first();
      if (await topicSel.count()) {
        await topicSel.selectOption({ label: 'Orders' }).catch(() => topicSel.selectOption({ index: 1 }));
        await waitForAjax(page, 250);
      }
      await page.locator('[id*="comments-control"] textarea:visible').first().fill('Checking order status.');
      await waitForAjax(page, 300);
      await page.locator('.fr-save-final-button button:visible').first().click();
      await waitForAjax(page, 1400);

      // 1. Summary page with Import button
      await gotoOrbeon(page, baseUrl, '/fr/acme/contact/summary', {
        scheme: 'light',
        viewport: { width: 1360, height: 620 },
        extraWaitMs: 800,
      });
      const rSummary = await captureImportViewport(page, 'form-runner/images/fr-excel-import-summary.webp', {
        width: 1360,
        height: 520,
        scale,
        keepPng,
      });

      // Click Import button to open Import wizard
      await page.locator('.fr-buttons button:visible').filter({ hasText: /Import/i }).first().click();
      await waitForOrbeonReady(page, { extraWaitMs: 800 });

      // 2. Step 1: Form Version — select version 2 so version comment & record count populate
      const verSel = page.locator('select:visible').first();
      if (await verSel.count()) {
        const opts = await verSel.locator('option').evaluateAll((els) =>
          els.map((e) => ({ value: e.value, label: e.textContent.trim() })),
        );
        const v2 = opts.find((o) => o.label === '2' || o.value === '2') || opts[opts.length - 1];
        if (v2 && v2.value) {
          await verSel.selectOption(v2.value);
          await waitForAjax(page, 600);
        }
      }
      await captureImportViewport(page, 'form-runner/images/fr-excel-import-version.webp', {
        width: 1360,
        height: 620,
        scale,
        keepPng,
      });

      // Helper to advance 2026.1 Import wizard via [id*="fr-button-wizard-next"]
      const clickWizardNext = async () => {
        const nextBtn = page.locator('[id*="fr-button-wizard-next"] button:visible').first();
        await nextBtn.waitFor({ state: 'visible', timeout: 15000 });
        await nextBtn.click();
        await waitForAjax(page, 600);
      };
      await clickWizardNext();

      // Upload acme-contact.xlsx
      const fileInput = page.locator('input[type="file"]').first();
      await fileInput.setInputFiles(ACME_XLSX_VALID);
      await page.locator('.alert-success:visible, .fr-callout:visible, [class*="alert"]:has-text("Upload complete"), [id*="fr-button-wizard-next"] button:visible:not([disabled])').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
      await waitForAjax(page, 700);

      // 3. Step 2: File selected / Upload complete
      await captureImportViewport(page, 'form-runner/images/fr-excel-import-select.webp', {
        width: 1360,
        height: 620,
        scale,
        keepPng,
      });

      // Click Validate -> Step 3: Validation
      const nextBtn = page.locator('[id*="fr-button-wizard-next"] button:visible').first();
      await nextBtn.click();
      await page.waitForTimeout(150);

      // 4. Step 3: Validating (capture while Cancel Validation or progress bar is visible if caught)
      const hasCancelVal = await page.locator('.import-cancel-validation-trigger button:visible, button:visible:has-text("Cancel Validation")').count();
      if (hasCancelVal > 0) {
        await captureImportViewport(page, 'form-runner/images/fr-excel-import-validating.webp', {
          width: 1360,
          height: 640,
          scale,
          keepPng,
        });
      }

      // Wait for validation to complete (dismiss Upload complete toast so card header stays clean)
      await page.locator('[id*="fr-button-wizard-next"] button:visible:not([disabled])').first().waitFor({ state: 'visible', timeout: 25000 }).catch(() => {});
      await waitForAjax(page, 600);
      await dismissToasts(page);

      // 5. Step 3: Validated
      await captureImportViewport(page, 'form-runner/images/fr-excel-import-validated.webp', {
        width: 1360,
        height: 620,
        scale,
        keepPng,
      });

      // Click Submit -> Step 4: Import starts immediately in 2026.1
      await clickWizardNext();

      // Wait for Import complete
      await page.locator('[class*="callout"]:has-text("complete"), [class*="alert"]:has-text("complete"), button:visible:has-text("Start Over"), [id*="fr-button-wizard-next"] button:visible').first().waitFor({ state: 'visible', timeout: 30000 });
      await waitForAjax(page, 600);
      await dismissToasts(page);

      // 8. Step 4: Imported complete
      await captureImportViewport(page, 'form-runner/images/fr-excel-import-imported.webp', {
        width: 1360,
        height: 620,
        scale,
        keepPng,
      });

      // --- Catch live mid-progress bars (Validating & Importing) using 200-row batch ---
      await gotoOrbeon(page, baseUrl, '/fr/acme/contact/import', {
        scheme: 'light',
        viewport: { width: 1360, height: 640 },
        extraWaitMs: 700,
      });
      const verSelLarge = page.locator('select:visible').first();
      if (await verSelLarge.count()) {
        const opts = await verSelLarge.locator('option').evaluateAll((els) =>
          els.map((e) => ({ value: e.value, label: e.textContent.trim() })),
        );
        const v2 = opts.find((o) => o.label === '2' || o.value === '2') || opts[opts.length - 1];
        if (v2 && v2.value) {
          await verSelLarge.selectOption(v2.value);
          await waitForAjax(page, 400);
        }
      }
      await clickWizardNext();
      await page.locator('input[type="file"]').first().setInputFiles(ACME_XLSX_LARGE);
      await page.locator('[id*="fr-button-wizard-next"] button:visible:not([disabled])').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
      await waitForAjax(page, 500);
      await dismissToasts(page);
      await page.locator('[id*="fr-button-wizard-next"] button:visible').first().click();
      // Wait for Cancel Validation button (in-progress state) and capture immediately
      const cancelVal = page.locator('.import-cancel-validation-trigger button:visible, button:visible:has-text("Cancel Validation")').first();
      await cancelVal.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
      if (await cancelVal.count()) {
        await page.waitForTimeout(120);
        await captureImportViewport(page, 'form-runner/images/fr-excel-import-validating.webp', {
          width: 1360,
          height: 620,
          scale,
          keepPng,
        });
      }
      // Wait for 200-row validation to complete, then start import to catch Importing progress bar
      await page.locator('[id*="fr-button-wizard-next"] button:visible:not([disabled])').first().waitFor({ state: 'visible', timeout: 45000 }).catch(() => {});
      await waitForAjax(page, 400);
      await page.locator('[id*="fr-button-wizard-next"] button:visible').first().click();
      const cancelImp = page.locator('.import-cancel-import-trigger button:visible, button:visible:has-text("Cancel Import")').first();
      await cancelImp.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
      if (await cancelImp.count()) {
        await page.waitForTimeout(150);
        await captureImportViewport(page, 'form-runner/images/fr-excel-import-importing.webp', {
          width: 1360,
          height: 620,
          scale,
          keepPng,
        });
        // Cancel remaining rows so DB stays fast
        await cancelImp.click().catch(() => {});
        await waitForAjax(page, 600);
      }

      // --- XML import with validation error + Review Data ---
      await gotoOrbeon(page, baseUrl, '/fr/acme/contact/import', {
        scheme: 'light',
        viewport: { width: 1360, height: 640 },
        extraWaitMs: 800,
      });
      const verSelXml = page.locator('select:visible').first();
      if (await verSelXml.count()) {
        const opts = await verSelXml.locator('option').evaluateAll((els) =>
          els.map((e) => ({ value: e.value, label: e.textContent.trim() })),
        );
        const v2 = opts.find((o) => o.label === '2' || o.value === '2') || opts[opts.length - 1];
        if (v2 && v2.value) {
          await verSelXml.selectOption(v2.value);
          await waitForAjax(page, 500);
        }
      }
      await clickWizardNext();
      await page.locator('input[type="file"]').first().setInputFiles(ACME_XML_INVALID);
      await page.locator('[id*="fr-button-wizard-next"] button:visible:not([disabled])').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
      await waitForAjax(page, 600);
      await dismissToasts(page);
      await clickWizardNext();
      await page.locator('button:visible').filter({ hasText: /Review Data/i }).first().waitFor({ state: 'visible', timeout: 15000 });
      await waitForAjax(page, 500);

      // 9. Named ranges / XML validation errors (fullPage so bottom buttons are never clipped)
      await blurAndClearHover(page);
      await capturePage(page, 'form-runner/images/fr-excel-import-named-ranges-validation-errors.webp', {
        width: 1360,
        height: 640,
        fullPage: true,
        scale,
        keepPng,
      });

      // 10. Click Review Data -> XForms replace="all" renders ACME Contact Form pre-filled with validation error on Topic
      await page.locator('button:visible').filter({ hasText: /Review Data/i }).first().click();
      await page.locator('[id*="first-name-control"] input:visible').first().waitFor({ state: 'visible', timeout: 25000 });
      await waitForOrbeonReady(page, { extraWaitMs: 900 });
      await blurAndClearHover(page);
      await capturePage(page, 'form-runner/images/fr-excel-import-named-ranges-data-review.webp', {
        width: 1360,
        height: 920,
        fullPage: true,
        scale,
        keepPng,
      });

      // --- Allow invalid documents + Spreadsheet Issues table (acme/contact-allow-invalid) ---
      const invalidAllowedXml = baseXml.replace(
        '<form-name>contact</form-name>',
        '<form-name>contact-allow-invalid</form-name>',
      );
      await publishXml(page, baseUrl, invalidAllowedXml, { versionMode: 'new', comment: 'Allow invalid import demo' });
      await gotoOrbeon(page, baseUrl, '/fr/acme/contact-allow-invalid/import', {
        scheme: 'light',
        viewport: { width: 1360, height: 640 },
        extraWaitMs: 800,
      });
      // Detect whether we are on Form Version step (select visible) or directly on Upload step
      const verSelInv = page.locator('select:visible').first();
      if (await verSelInv.count()) {
        await verSelInv.selectOption({ index: 1 }).catch(() => {});
        await waitForAjax(page, 400);
        await clickWizardNext();
      }
      await page.locator('input[type="file"]').first().setInputFiles(ACME_XLSX_INVALID);
      await page.locator('[id*="fr-button-wizard-next"] button:visible:not([disabled])').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
      await waitForAjax(page, 600);
      await dismissToasts(page);
      await clickWizardNext();
      await page.locator('.fr-import-errors-table:visible, [id*="fr-button-wizard-next"] button:visible:not([disabled])').first().waitFor({ state: 'visible', timeout: 25000 }).catch(() => {});
      await waitForAjax(page, 600);

      // 11. Validation screen with allow-invalid-documents checkbox & Spreadsheet Issues table
      await blurAndClearHover(page);
      await capturePage(page, 'form-runner/images/fr-excel-import-validate-allow-invalid.webp', {
        width: 1360,
        height: 760,
        fullPage: true,
        scale,
        keepPng,
      });

      return rSummary;
    },
  },
];
