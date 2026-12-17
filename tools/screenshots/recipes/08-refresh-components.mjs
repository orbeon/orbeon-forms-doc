import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gotoOrbeon, captureElement, captureUnion, selectWizardSection, waitForAjax } from '../lib/capture.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PRESENTERS_FIXTURE = path.resolve(__dirname, '../fixtures/repeated-grid-presenters.xhtml');

const CONTROLS_PATH = '/fr/orbeon-features/controls/new';
const VALIDATION_PATH = '/fr/orbeon-features/validation-and-alerts/edit/d41a01c5e1ec4b219f01e1a2b3c4d601';
const REPEATED_GRIDS_PATH = '/fr/orbeon-features/repeated-grids/new';
const REPEATS_IN_PRACTICE_PATH = '/fr/orbeon-features/repeats-in-practice/edit/d44a01c5e1ec4b219f01e1a2b3c4d601';
const EXPENSE_PATH = '/fr/orbeon-demos/expense-report/new';
const PTA_REMITTANCE_PATH = '/fr/orbeon-demos/pta-remittance/edit/aed126ad8341b629f3b19ee7f3e9d4f7c83ebfe5';
const INVOICE_PATH = '/fr/orbeon-demos/invoice/edit/d01dd9fa13ff9ffc972826b4f4f5070eda0de76b';
const FB_NEW_PATH = '/fr/orbeon/builder/new';

async function ensureControls(page, baseUrl) {
  const cur = page.url();
  if (!cur.includes(CONTROLS_PATH) || !cur.includes('fr-color-scheme=light')) {
    await gotoOrbeon(page, baseUrl, CONTROLS_PATH, { scheme: 'light', extraWaitMs: 600 });
  }
}

async function blurActive(page) {
  await page.evaluate(() => {
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
  });
  await page.waitForTimeout(100);
}

function refreshCtrlShot(
  id,
  selector,
  output,
  { section = null, padding = 14, paddingTop = 6, paddingBottom = 6, before = null } = {},
) {
  return {
    id,
    group: 'refresh-components',
    sessionKey: 'refresh-controls-light',
    output,
    async run({ page, baseUrl, output: out, scale, keepPng }) {
      await ensureControls(page, baseUrl);
      await selectWizardSection(page, section);
      const loc = page.locator(selector).first();
      await loc.waitFor({ state: 'visible', timeout: 10000 });
      await loc.scrollIntoViewIfNeeded();
      await blurActive(page);
      if (before) {
        await before(page, loc);
      }
      return captureElement(page, loc, out, {
        padding,
        paddingTop,
        paddingBottom,
        scale,
        keepPng,
      });
    },
  };
}

async function ensurePresentersTestFrame(page, baseUrl) {
  const existingIframe = page.locator('dialog[open] iframe').first();
  if (await existingIframe.isVisible().catch(() => false)) {
    const frame = await existingIframe.contentFrame();
    if (frame && (await frame.locator('[id$="full-single-grid-grid"]').count().catch(() => 0)) > 0) {
      return { iframeEl: existingIframe, frame };
    }
  }

  const formXml = fs.readFileSync(PRESENTERS_FIXTURE, 'utf8');
  await gotoOrbeon(page, baseUrl, FB_NEW_PATH, {
    scheme: 'light',
    viewport: { width: 1440, height: 1800 },
    extraWaitMs: 600,
  });
  await page.locator('dialog[open] button').filter({ hasText: /Start Editing/i }).first().click();
  await waitForAjax(page, 600);

  // Open Advanced -> Edit Source and replace with the Presenter/Topic fixture XML
  const advTab = page
    .locator('.fb-toolbox [role="tab"], .fb-toolbox .nav-tabs a, .fb-toolbox .nav-tabs button')
    .filter({ hasText: /^Advanced$/i })
    .first();
  await advTab.click();
  await waitForAjax(page, 300);
  await page.locator('.fb-toolbox button:visible').filter({ hasText: /Edit Source/i }).first().click();
  await waitForAjax(page, 500);

  await page.evaluate((xml) => {
    const dlg = [...document.querySelectorAll('dialog[open]')].pop();
    const cmEl = dlg.querySelector('.CodeMirror');
    if (cmEl && cmEl.CodeMirror) {
      const cm = cmEl.CodeMirror;
      cm.focus();
      const lastLine = cm.lastLine();
      const lastCh = cm.getLine(lastLine).length;
      cm.replaceRange(xml, { line: 0, ch: 0 }, { line: lastLine, ch: lastCh }, '+input');
      cm.getInputField().blur();
    }
  }, formXml);
  await waitForAjax(page, 600);
  await page.locator('dialog[open]').last().locator('button').filter({ hasText: /^Apply$/i }).first().click();
  await waitForAjax(page, 1000);

  // Open Test preview and expand the dialog/iframe so tall multi-line grids never clip
  const testBtn = page.locator('.fr-buttons button:visible').filter({ hasText: /\bTest\b/i }).first();
  await testBtn.click();
  await waitForAjax(page, 1000);

  const testDlg = page.locator('dialog[open]').last();
  const iframeEl = testDlg.locator('iframe').first();
  await iframeEl.waitFor({ state: 'visible', timeout: 10000 });
  const frame = await iframeEl.contentFrame();
  await frame.locator('[id$="full-single-grid-grid"]').first().waitFor({ state: 'visible', timeout: 10000 });

  // Expand dialog & iframe to fit full form height cleanly
  await page.evaluate(() => {
    const dlg = [...document.querySelectorAll('dialog[open]')].pop();
    if (dlg) {
      dlg.style.maxHeight = 'none';
      dlg.style.width = '1260px';
      dlg.style.maxWidth = '1260px';
      const ifr = dlg.querySelector('iframe');
      if (ifr) {
        ifr.style.height = '2400px';
        ifr.style.maxHeight = 'none';
      }
    }
  });
  await page.setViewportSize({ width: 1440, height: 2600 });
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    const dlg = [...document.querySelectorAll('dialog[open]')].pop();
    const ifr = dlg && dlg.querySelector('iframe');
    const doc = ifr && ifr.contentDocument;
    if (doc && doc.activeElement && typeof doc.activeElement.blur === 'function') {
      doc.activeElement.blur();
    }
  });
  return { iframeEl, frame };
}

async function captureInFrame(page, frameLocator, outRelPath, { padding = 14, scale = 2, keepPng = false } = {}) {
  const box = await frameLocator.boundingBox();
  if (!box) throw new Error(`captureInFrame: target has no bounding box for ${outRelPath}`);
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
  return captureElement(page, '#__orbeon_doc_shot_rect__', outRelPath, { padding, scale, keepPng });
}

export const shots = [
  // Text: Character Counter
  refreshCtrlShot('refresh-character-counter', '[id$="input-counter-control"]', 'form-runner/images/control-character-counter.webp', {
    section: 'Text Controls',
  }),

  // Number (with m/s suffix via Form Builder Test) & Right-Aligned Numbers (PTA Remittance + Invoice)
  {
    id: 'refresh-number',
    group: 'refresh-components',
    output: 'form-runner/images/control-number.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, FB_NEW_PATH, { scheme: 'light', extraWaitMs: 600 });
      await page.locator('dialog[open] button').filter({ hasText: /Start Editing/i }).first().click();
      await waitForAjax(page, 600);

      // Insert a Number control in the first cell via Quick Insert
      await page.locator('.fb-cell-quick-insert-btn').first().click();
      await page.waitForTimeout(250);
      const qi = page.locator('.fb-quick-insert-panel input').first();
      await qi.fill('Number');
      await page.waitForTimeout(200);
      await qi.press('Enter');
      await waitForAjax(page, 600);

      // Open Control Settings and set Suffix = "m/s", Label = "Number", Hint = "Number field with validation"
      const numCell = page.locator('.fb-main-inner .fr-grid-td:has(.xbl-fr-number)').first();
      await numCell.hover();
      await page.waitForTimeout(200);
      await page.locator('.fb-control-edit-details:visible').first().click();
      await waitForAjax(page, 500);

      const dlg = page.locator('dialog[open]').last();
      const suffixInput = dlg.locator('[id*="suffix-control"] input[type="text"]').first();
      await suffixInput.fill('m/s');
      await suffixInput.blur();
      await waitForAjax(page, 300);

      await dlg.locator('.nav-tabs a, .nav-tabs button, [role="tab"]').filter({ hasText: 'Label / Hint / Help' }).first().click();
      await waitForAjax(page, 400);
      const visibleInputs = dlg.locator('.tab-pane.active input[type="text"]:not([readonly]):visible, .xforms-case-selected input[type="text"]:not([readonly]):visible');
      const count = await visibleInputs.count();
      if (count >= 2) {
        await visibleInputs.nth(0).fill('Number');
        await visibleInputs.nth(1).fill('Number field with validation');
      } else {
        const anyInputs = dlg.locator('input[type="text"]:not([readonly]):visible');
        await anyInputs.nth(0).fill('Number');
        if ((await anyInputs.count()) >= 2) {
          await anyInputs.nth(1).fill('Number field with validation');
        }
      }

      await dlg.locator('button').filter({ hasText: /^Apply$/i }).first().click();
      await waitForAjax(page, 500);

      // Open Test preview at a compact viewport width so the 6-col cell matches a ~280px control width
      const testBtn = page.locator('.fr-buttons button:visible').filter({ hasText: /\bTest\b/i }).first();
      await testBtn.click();
      await waitForAjax(page, 900);
      await page.setViewportSize({ width: 720, height: 900 });
      await page.waitForTimeout(250);

      const testDlg = page.locator('dialog[open]').last();
      const iframeEl = testDlg.locator('iframe').first();
      await iframeEl.waitFor({ state: 'visible', timeout: 10000 });
      const frame = await iframeEl.contentFrame();
      const numCtrl = frame.locator('.xbl-fr-number').first();
      await numCtrl.waitFor({ state: 'visible', timeout: 10000 });
      const numInput = numCtrl.locator('input').first();
      await numInput.fill('299792458');
      await numInput.blur();
      await page.waitForTimeout(400);

      // Compute element rect in page coordinates (iframe offset + control rect) and clip-capture
      const frameBox = await iframeEl.boundingBox();
      const ctrlBox = await numCtrl.boundingBox();
      const padX = 14;
      const padY = 10;
      const x = Math.max(0, Math.floor(ctrlBox.x - padX));
      const y = Math.max(0, Math.floor(ctrlBox.y - padY));
      const width = Math.ceil(ctrlBox.width + padX * 2);
      const height = Math.ceil(ctrlBox.height + padY * 2);
      // Use captureElement directly on a virtual target via page screenshot? captureElement accepts FrameLocator? No, compute via locator in frame!
      // Instead, Playwright locator.screenshot() or page.screenshot clip works, and captureElement wraps page.screenshot.
      // Let's pass a tiny clip helper by positioning a zero-visual wrapper or calling captureElement on a matching dummy? Better: pass page directly!
      // Even simpler: evaluate inside main page to position an invisible measurement box at (x, y, width, height) for captureElement!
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
      }, { x: ctrlBox.x, y: ctrlBox.y, width: ctrlBox.width, height: ctrlBox.height });
      return captureElement(page, '#__orbeon_doc_shot_rect__', output, {
        padding: 14,
        paddingTop: 10,
        paddingBottom: 10,
        scale,
        keepPng,
      });
    },
  },
  {
    id: 'refresh-number-right-aligned',
    group: 'refresh-components',
    output: 'form-runner/images/control-number-right-aligned.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, PTA_REMITTANCE_PATH, { scheme: 'light', extraWaitMs: 700 });
      await blurActive(page);
      return captureUnion(
        page,
        ['[id$="members-count-control"]', '[id$="total-check-amount-control"]'],
        output,
        { padding: 14, scale, keepPng },
      );
    },
  },
  {
    id: 'refresh-number-right-aligned-repeated-grid',
    group: 'refresh-components',
    output: 'form-runner/images/control-number-right-aligned-repeated-grid.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, INVOICE_PATH, { scheme: 'light', extraWaitMs: 700 });
      await blurActive(page);
      return captureUnion(
        page,
        ['[id$="invoice-items-section≡grid-3-grid"]', '[id$="invoice-items-section≡grid-4-grid"]'],
        output,
        { padding: 14, scale, keepPng },
      );
    },
  },
  {
    id: 'refresh-currency',
    group: 'refresh-components',
    sessionKey: 'refresh-controls-light',
    output: 'form-runner/images/control-currency.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureControls(page, baseUrl);
      await selectWizardSection(page, 'Number Controls');
      await blurActive(page);
      return captureUnion(page, ['[id$="currency-control"]', '[id$="currency-right-control"]'], output, {
        padding: 14,
        paddingTop: 6,
        paddingBottom: 6,
        scale,
        keepPng,
      });
    },
  },

  // Date & Time
  refreshCtrlShot('refresh-dropdown-date', '[id$="dropdown-date-control"]', 'form-runner/images/control-dropdown-date.webp', {
    section: 'Date and Time',
    paddingTop: 4,
    paddingBottom: 4,
  }),
  {
    id: 'refresh-time-controls',
    group: 'refresh-components',
    sessionKey: 'refresh-controls-light',
    output: 'form-runner/images/control-time-controls.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureControls(page, baseUrl);
      await selectWizardSection(page, 'Date and Time');
      await blurActive(page);
      return captureUnion(
        page,
        [
          '[id$="time-control"]',
          '[id$="time-24hour-control"]',
          '[id$="time-12hour-noseconds-control"]',
          '[id$="time-24hour-noseconds-control"]',
        ],
        output,
        {
          padding: 14,
          paddingTop: 4,
          paddingBottom: 6,
          scale,
          keepPng,
        },
      );
    },
  },

  // Selection & Boolean
  refreshCtrlShot('refresh-open-select1-minimal', '[id$="dropdown-with-other-control"]', 'form-runner/images/control-open-select1-minimal.webp', {
    section: 'Dropdowns',
  }),
  refreshCtrlShot(
    'refresh-open-select1-minimal-please-select',
    '[id$="dropdown-with-other-control"]',
    'form-runner/images/control-open-select1-minimal-please-select.webp',
    {
      section: 'Dropdowns',
      before: async (page, loc) => {
        const sel = loc.locator('select').first();
        await sel.selectOption({ index: 0 });
        await waitForAjax(page, 300);
        await blurActive(page);
      },
    },
  ),
  refreshCtrlShot('refresh-open-select1', '[id$="radio-buttons-with-other-control"]', 'form-runner/images/control-open-select1.webp', {
    section: 'Single Selection',
    paddingTop: 4,
    paddingBottom: 4,
  }),
  refreshCtrlShot('refresh-checkbox-input', '[id$="checkbox-input-control"]', 'form-runner/images/control-checkbox-input.webp', {
    section: 'Boolean, Rating, and Color',
  }),
  {
    id: 'refresh-checkbox-and-boolean',
    group: 'refresh-components',
    sessionKey: 'refresh-controls-light',
    output: 'form-runner/images/control-checkbox-and-boolean.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await ensureControls(page, baseUrl);
      await selectWizardSection(page, 'Boolean, Rating, and Color');
      await blurActive(page);
      return captureUnion(
        page,
        ['[id$="checkbox-input-control"]', '[id$="checkbox-input-label-top-control"]'],
        output,
        { padding: 14, paddingTop: 6, paddingBottom: 6, scale, keepPng },
      );
    },
  },
  refreshCtrlShot('refresh-yesno-input', '[id$="yesno-input-control"]', 'form-runner/images/control-yesno-input.webp', {
    section: 'Boolean, Rating, and Color',
  }),

  // International & US
  refreshCtrlShot('refresh-isin', '[id$="international-securities-identification-number-isin-control"]', 'form-runner/images/control-isin.webp', {
    section: 'International Controls',
  }),
  refreshCtrlShot('refresh-lei', '[id$="legal-entity-identifier-lei-control"]', 'form-runner/images/control-lei.webp', {
    section: 'International Controls',
  }),
  refreshCtrlShot('refresh-us-state', '[id$="us-state-control"]', 'form-runner/images/control-us-state.webp', {
    section: 'US Controls',
  }),
  refreshCtrlShot('refresh-us-ssn', '[id$="us-ssn-control"]', 'form-runner/images/control-us-ssn.webp', {
    section: 'US Controls',
  }),
  refreshCtrlShot('refresh-us-ssn-revealed', '[id$="us-ssn-control"]', 'form-runner/images/control-us-ssn-revealed.webp', {
    section: 'US Controls',
    before: async (page, loc) => {
      const cb = loc.locator('input[type="checkbox"]').first();
      if (!(await cb.isChecked())) {
        await cb.check();
        await waitForAjax(page, 300);
      }
      await blurActive(page);
    },
  }),
  refreshCtrlShot('refresh-us-ein', '[id$="us-ein-control"]', 'form-runner/images/control-us-ein.webp', {
    section: 'US Controls',
  }),

  // Signature, Attachments & Video
  refreshCtrlShot('refresh-handwritten-signature', '[id$="handwritten-signature-control"]', 'form-runner/images/control-handwritten-signature.webp', {
    section: 'Signatures & Consent',
  }),
  refreshCtrlShot('refresh-attachment-multiple', '[id$="multiple-file-attachment-control"]', 'form-runner/images/control-attachment-multiple.webp', {
    section: 'Files',
    before: async (page, loc) => {
      // Remove default image-only attachments and upload mixed spreadsheet, PDF, and image files
      for (let i = 0; i < 6; i++) {
        const rm = loc.locator('.fr-attachment-remove button:visible').first();
        if (!(await rm.count())) break;
        await rm.click();
        await waitForAjax(page, 300);
      }
      const fileInput = loc.locator('input[type="file"]').first();
      await fileInput.setInputFiles([
        {
          name: 'Yearly Numbers.xlsx',
          mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          buffer: Buffer.alloc(102400, 0x50),
        },
        {
          name: 'Report v2.pdf',
          mimeType: 'application/pdf',
          buffer: Buffer.from('%PDF-1.4\n' + ' '.repeat(20480) + '\n%%EOF'),
        },
        {
          name: 'Passport photo.jpg',
          mimeType: 'image/jpeg',
          buffer: Buffer.alloc(50176, 0xff),
        },
      ]);
      await waitForAjax(page, 800);
      await blurActive(page);
    },
  }),
  refreshCtrlShot('refresh-video', '[id$="static-video-control"]', 'form-runner/images/control-video.webp', {
    section: 'Audio and Video',
    before: async (page, loc) => {
      // Wait for first video frame to decode & fade out browser loading spinner
      await page.waitForFunction(
        (el) => {
          const v = el.querySelector('video');
          return v && v.readyState >= 3 && v.videoWidth > 0;
        },
        await loc.elementHandle(),
        { timeout: 10000 },
      ).catch(() => {});
      await page.waitForTimeout(900);
    },
  }),
  refreshCtrlShot('refresh-video-attachment', '[id$="video-attachment-control"]', 'form-runner/images/control-video-attachment.webp', {
    section: 'Audio and Video',
    before: async (page, loc) => {
      await page.waitForFunction(
        (el) => {
          const v = el.querySelector('video');
          return v && v.readyState >= 2 && v.videoWidth > 0;
        },
        await loc.elementHandle(),
        { timeout: 10000 },
      ).catch(() => {});
      await page.waitForTimeout(300);
    },
  }),

  // Error Summary (errors + warnings + info)
  {
    id: 'refresh-error-summary',
    group: 'refresh-components',
    output: 'form-runner/images/control-error-summary-2026.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, VALIDATION_PATH, { scheme: 'light', extraWaitMs: 700 });
      // Clear first required input so the summary shows an Error alongside Warning & Info alerts
      const reqInput = page.locator('.xforms-required input[type="text"], .xforms-required input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"])').first();
      if (await reqInput.count()) {
        await reqInput.fill('');
        await reqInput.blur();
        await waitForAjax(page, 400);
      }
      // Click Save to visit all controls and reveal the bottom error summary
      const saveBtn = page.locator('.fr-buttons button').filter({ hasText: /Save/i }).first();
      await saveBtn.click();
      await waitForAjax(page, 600);
      // Dismiss any validation error dialog so the backdrop does not dim the error summary
      const openDialog = page.locator('dialog[open]').first();
      if (await openDialog.count()) {
        const closeBtn = openDialog.locator('button:visible').first();
        if (await closeBtn.count()) {
          await closeBtn.click();
        } else {
          await page.keyboard.press('Escape');
        }
        await waitForAjax(page, 300);
      }
      await blurActive(page);
      const summary = page.locator('#error-summary-control-bottom, .xbl-fr-error-summary').first();
      await summary.waitFor({ state: 'visible', timeout: 10000 });
      return captureElement(page, summary, output, { padding: 14, paddingBottom: 6, scale, keepPng });
    },
  },

  // Section Open & Closed
  {
    id: 'refresh-section-open',
    group: 'refresh-components',
    sessionKey: 'refresh-section-light',
    output: 'form-runner/images/control-section-open.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, EXPENSE_PATH, { scheme: 'light', extraWaitMs: 700 });
      await blurActive(page);
      const sec = page.locator('.xbl-fr-section').first();
      await sec.waitFor({ state: 'visible', timeout: 10000 });
      return captureElement(page, sec, output, { padding: 14, scale, keepPng });
    },
  },
  {
    id: 'refresh-section-closed',
    group: 'refresh-components',
    sessionKey: 'refresh-section-light',
    output: 'form-runner/images/control-section-closed.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      if (!page.url().includes(EXPENSE_PATH)) {
        await gotoOrbeon(page, baseUrl, EXPENSE_PATH, { scheme: 'light', extraWaitMs: 700 });
      }
      const sec = page.locator('.xbl-fr-section').first();
      await sec.waitFor({ state: 'visible', timeout: 10000 });
      // Click the section title toggle button (not button.xforms-help)
      const toggle = sec.locator('.fr-section-title button.btn-link').first();
      await toggle.click();
      await waitForAjax(page, 500);
      await blurActive(page);
      return captureElement(page, sec, output, { padding: 14, scale, keepPng });
    },
  },

  // Repeated Section (Full & Row Menu)
  {
    id: 'refresh-section-repeat-full',
    group: 'refresh-components',
    sessionKey: 'refresh-section-repeat-light',
    output: 'form-runner/images/control-section-repeat-full.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, REPEATS_IN_PRACTICE_PATH, { scheme: 'light', extraWaitMs: 700 });
      await selectWizardSection(page, 'Workstreams');
      await blurActive(page);
      const sec = page.locator('[id$="workstreams-section"]').first();
      await sec.waitFor({ state: 'visible', timeout: 10000 });
      return captureElement(page, sec, output, { padding: 14, maxHeight: 720, scale, keepPng });
    },
  },
  {
    id: 'refresh-section-repeat-menu',
    group: 'refresh-components',
    sessionKey: 'refresh-section-repeat-light',
    output: 'form-runner/images/control-section-repeat-menu.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      if (!page.url().includes(REPEATS_IN_PRACTICE_PATH)) {
        await gotoOrbeon(page, baseUrl, REPEATS_IN_PRACTICE_PATH, { scheme: 'light', extraWaitMs: 700 });
        await selectWizardSection(page, 'Workstreams');
      }
      const sec = page.locator('[id$="workstreams-section"]').first();
      await sec.waitFor({ state: 'visible', timeout: 10000 });
      const menuBtn = sec.locator('.fr-repeat-menu button, .fr-section-repeat-menu button, .dropdown-toggle').first();
      await menuBtn.scrollIntoViewIfNeeded();
      await menuBtn.click();
      await page.waitForTimeout(300);
      const menu = page.locator('.fr-repeat-menu .dropdown-menu, ul.dropdown-menu:visible, .dropdown-menu.show').first();
      await menu.waitFor({ state: 'visible', timeout: 5000 });
      return captureUnion(page, [menuBtn, menu], output, {
        padding: 16,
        scale,
        keepPng,
      });
    },
  },

  // Repeated Grids (Full single/multi, Minimal single/multi, Row Menu)
  {
    id: 'refresh-grid-full-single',
    group: 'refresh-components',
    sessionKey: 'refresh-grids-presenters',
    output: 'form-runner/images/control-grid-full-single.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const { frame } = await ensurePresentersTestFrame(page, baseUrl);
      const grid = frame.locator('[id$="full-single-grid-grid"]').first();
      await grid.waitFor({ state: 'visible', timeout: 10000 });
      return captureInFrame(page, grid, output, { padding: 14, scale, keepPng });
    },
  },
  {
    id: 'refresh-grid-full-multi',
    group: 'refresh-components',
    sessionKey: 'refresh-grids-presenters',
    output: 'form-runner/images/control-grid-full-multi.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const { frame } = await ensurePresentersTestFrame(page, baseUrl);
      const grid = frame.locator('[id$="full-multi-grid-grid"]').first();
      await grid.waitFor({ state: 'visible', timeout: 10000 });
      return captureInFrame(page, grid, output, { padding: 14, scale, keepPng });
    },
  },
  {
    id: 'refresh-grid-minimal-single',
    group: 'refresh-components',
    sessionKey: 'refresh-grids-presenters',
    output: 'form-runner/images/control-grid-minimal-single.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const { frame } = await ensurePresentersTestFrame(page, baseUrl);
      const grid = frame.locator('[id$="minimal-single-grid-grid"]').first();
      await grid.waitFor({ state: 'visible', timeout: 10000 });
      return captureInFrame(page, grid, output, { padding: 14, scale, keepPng });
    },
  },
  {
    id: 'refresh-grid-minimal-multi',
    group: 'refresh-components',
    sessionKey: 'refresh-grids-presenters',
    output: 'form-runner/images/control-grid-minimal-multi.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const { frame } = await ensurePresentersTestFrame(page, baseUrl);
      const grid = frame.locator('[id$="minimal-multi-grid-grid"]').first();
      await grid.waitFor({ state: 'visible', timeout: 10000 });
      return captureInFrame(page, grid, output, { padding: 14, scale, keepPng });
    },
  },
  {
    id: 'refresh-grid-menu',
    group: 'refresh-components',
    sessionKey: 'refresh-grids-presenters',
    output: 'form-runner/images/control-grid-menu.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      const { frame } = await ensurePresentersTestFrame(page, baseUrl);
      const grid = frame.locator('[id$="full-single-grid-grid"]').first();
      await grid.waitFor({ state: 'visible', timeout: 10000 });
      const menuBtn = grid.locator('.fr-grid-dropdown-button, button.dropdown-toggle').first();
      await menuBtn.click();
      await page.waitForTimeout(300);
      const menu = frame.locator('ul.dropdown-menu:visible, .dropdown-menu:visible').first();
      await menu.waitFor({ state: 'visible', timeout: 5000 });
      const b1 = await menuBtn.boundingBox();
      const b2 = await menu.boundingBox();
      const minX = Math.min(b1.x, b2.x);
      const minY = Math.min(b1.y, b2.y);
      const maxX = Math.max(b1.x + b1.width, b2.x + b2.width);
      const maxY = Math.max(b1.y + b1.height, b2.y + b2.height);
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
      }, { x: minX, y: minY, width: maxX - minX, height: maxY - minY });
      return captureElement(page, '#__orbeon_doc_shot_rect__', output, { padding: 16, scale, keepPng });
    },
  },
];
