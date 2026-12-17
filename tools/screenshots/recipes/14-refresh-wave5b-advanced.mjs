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
const MCP_WIDGETS_FIXTURE = path.resolve(__dirname, '../fixtures/mcp-widgets-form.xhtml');
const DB_EMPLOYEE_FIXTURE = path.resolve(__dirname, '../fixtures/database-services-employee.xhtml');
const TEMPLATE_SYNTAX_FIXTURE = path.resolve(__dirname, '../fixtures/template-syntax-demo.xhtml');
const ORDER_CONFIRMATION_FIXTURE = path.resolve(__dirname, '../fixtures/order-confirmation.xhtml');
const POSTPROCESS_PY = path.resolve(DOC_ROOT, 'tools/screenshots/lib/postprocess.py');

const EXPENSE_FB = '/fr/orbeon/builder/edit/9de81c414b44318ef24b08acc6554a75c8282013';
const BOOKSHELF_FB = '/fr/orbeon/builder/edit/52c62a05a09601f37a121101468f9f98';
const SERVICES_FB = '/fr/orbeon/builder/edit/bf27fe61cf153db2c9fd41d57fdd66aed527d7b7';
const NOBEL_FB = '/fr/orbeon/builder/edit/3262298263a0f6ff04c96499997aa27e9da7b53a';
const GLOBAL_LIB_FB = '/fr/orbeon/builder/edit/b6409b0a92db25b26445c0ea152ac636fd81366a';

const NOBEL_NEW = '/fr/orbeon-features/nobel-prizes/new';
const TRAVEL_NEW = '/fr/orbeon-features/travel/new';
const BOOKSHELF_SUMMARY = '/fr/orbeon-demos/bookshelf/summary';
const SURVEY_SUMMARY = '/fr/orbeon-demos/survey/summary';
const FORMS_ADMIN = '/fr/admin';

const SCRATCH_SQLITE_DB =
  '/Users/ebruchez/.gemini/antigravity/brain/2f23db41-1ea6-45b3-88f6-ee7fd526c329/scratch/clean-tomcat/temp/orbeon-clean.sqlite';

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

async function openToolboxTab(page, nameRegex) {
  await page
    .locator('.fb-toolbox .nav-tabs a, .fb-toolbox .nav-tabs button')
    .filter({ hasText: nameRegex })
    .first()
    .click();
  await waitForAjax(page, 350);
}

async function openAdvancedDialog(page, buttonRegex) {
  await openToolboxTab(page, /^Advanced$/i);
  const btn = page.locator('.fb-toolbox button:visible').filter({ hasText: buttonRegex }).first();
  await btn.waitFor({ state: 'visible', timeout: 10000 });
  await btn.click();
  await waitForAjax(page, 700);
  const dlg = page.locator('dialog[open]').last();
  await dlg.waitFor({ state: 'visible', timeout: 10000 });
  return dlg;
}

async function loadXmlIntoFb(page, baseUrl, xml, { viewport = { width: 1440, height: 1000 }, seedPath = EXPENSE_FB } = {}) {
  await gotoOrbeon(page, baseUrl, seedPath, { scheme: 'light', viewport, extraWaitMs: 900 });
  await closeAllDialogs(page);
  const srcDlg = await openAdvancedDialog(page, /Edit Source/i);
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

async function loadFixtureIntoFb(page, baseUrl, fixturePath, opts = {}) {
  const xml = fs.readFileSync(fixturePath, 'utf8');
  await loadXmlIntoFb(page, baseUrl, xml, opts);
}

async function postprocessClip(page, clip, output, { scale = 2, keepPng = false, mode = 'standard' } = {}) {
  fs.mkdirSync(TMP_DIR, { recursive: true });
  const absOut = path.resolve(DOC_ROOT, output);
  fs.mkdirSync(path.dirname(absOut), { recursive: true });
  const rawPng = path.join(TMP_DIR, `${path.basename(absOut, '.webp')}.raw.png`);
  await page.screenshot({ path: rawPng, clip, animations: 'disabled' });
  execFileSync('python3', [POSTPROCESS_PY, '--input', rawPng, '--output', absOut, '--mode', mode, '--scale', String(scale)], {
    stdio: 'inherit',
  });
  if (!keepPng && fs.existsSync(rawPng)) fs.unlinkSync(rawPng);
  const dims = execFileSync(
    'python3',
    ['-c', `from PIL import Image; im=Image.open("${absOut}"); print(f"{im.width}x{im.height}")`],
    { encoding: 'utf8' }
  ).trim();
  const [width, height] = dims.split('x').map(Number);
  return { output: absOut, width, height };
}

async function captureFromTestWeb(page, frameSelector, output, { scale, keepPng, pad = 12, beforeCapture = null, keepFocus = false } = {}) {
  const testWebBtn = page.locator('.fr-buttons .fr-test-button button:visible, .fr-buttons button.fr-test-button:visible').first();
  await testWebBtn.click();
  await waitForAjax(page, 1000);
  const testDlg = page.locator('dialog[open]').last();
  const frame = testDlg.frameLocator('iframe').first();
  const target = frame.locator(frameSelector).first();
  await target.waitFor({ state: 'visible', timeout: 15000 });
  await page.waitForTimeout(600);
  if (beforeCapture) {
    await beforeCapture(frame, page, testDlg);
    await page.waitForTimeout(400);
  }
  if (!keepFocus) {
    await frame.locator('body').evaluate(() => document.activeElement?.blur?.());
    await page.waitForTimeout(200);
  }
  const targetBox = await target.boundingBox();
  const vp = page.viewportSize() || { width: 1280, height: 1000 };
  const x = Math.max(0, Math.floor(targetBox.x - pad));
  const y = Math.max(0, Math.floor(targetBox.y - pad));
  const w = Math.min(Math.ceil(targetBox.width + pad * 2), vp.width - x);
  const h = Math.min(Math.ceil(targetBox.height + pad * 2), vp.height - y);
  return postprocessClip(page, { x, y, width: w, height: h }, output, { scale, keepPng });
}

export const shots = [
  // =========================================================================
  // ITEM 9a: form-builder/mcp.md — Widget Inventory form in 2026.1
  // =========================================================================
  {
    id: 'mcp-widgets-form',
    group: 'refresh-wave5b',
    output: 'form-builder/images/mcp-widgets-form.webp',
    description: 'Example Widget Inventory form created by an AI agent rendered in 2026.1',
    async run({ page, baseUrl, scale, keepPng }) {
      await loadFixtureIntoFb(page, baseUrl, MCP_WIDGETS_FIXTURE, { viewport: { width: 1280, height: 1180 } });
      const testWebBtn = page.locator('.fr-buttons .fr-test-button button:visible, .fr-buttons button.fr-test-button:visible').first();
      await testWebBtn.click();
      await waitForAjax(page, 1000);
      const testDlg = page.locator('dialog[open]').last();
      const iframe = testDlg.locator('iframe').first();
      const frame = testDlg.frameLocator('iframe').first();
      await frame.locator('#widget-inventory-section').waitFor({ state: 'visible', timeout: 15000 });
      await page.waitForTimeout(600);
      await frame.locator('body').evaluate(() => {
        document.activeElement?.blur?.();
        const btns = document.querySelector('.fr-buttons');
        if (btns) btns.style.display = 'none';
      });
      await page.waitForTimeout(250);
      const navBox = await frame.locator('.navbar').first().boundingBox();
      const secBox = await frame.locator('#widget-inventory-section').first().boundingBox();
      const frameBox = await iframe.boundingBox();
      const x = Math.max(0, Math.floor(frameBox.x));
      const y = Math.max(0, Math.floor(navBox.y));
      const w = Math.ceil(frameBox.width);
      const h = Math.ceil(secBox.y + secBox.height - navBox.y + 24);
      const res = await postprocessClip(page, { x, y, width: w, height: h }, this.output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },

  // =========================================================================
  // ITEM 9b: form-builder/http-services.md — Test Results: Original Response Body
  // =========================================================================
  {
    id: 'fb-http-service-test-response-body',
    group: 'refresh-wave5b',
    output: 'form-builder/images/fb-http-service-test-response-body.webp',
    description: 'HTTP Service Editor Test Results tab with Original Response Body',
    async run({ page, baseUrl, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, SERVICES_FB, {
        scheme: 'light',
        viewport: { width: 1280, height: 960 },
        extraWaitMs: 900,
      });
      await closeAllDialogs(page);
      const dlg = await openAdvancedDialog(page, /HTTP Services/i);
      // Click Add One to add a clean JSON test service
      const addOne = dlg.locator('button:visible').filter({ hasText: /Add One/i }).first();
      if (await addOne.count()) {
        await addOne.click();
        await waitForAjax(page, 500);
      }
      const nameInput = dlg.locator('input[id*="service-name"]:visible, input[type="text"]:visible').first();
      await nameInput.fill('get-posts');
      const urlInput = dlg.locator('input[id*="resource"]:visible, textarea[id*="resource"]:visible').first();
      await urlInput.fill('https://jsonplaceholder.typicode.com/posts?userId=1');
      await urlInput.press('Tab');
      await waitForAjax(page, 400);
      await dlg.locator('button:visible').filter({ hasText: /\bTest\b/i }).first().click();
      await waitForAjax(page, 3000);
      const origTab = dlg.locator('.nav-tabs a:visible, .nav-tabs button:visible, [role="tab"]:visible').filter({ hasText: /Original Response Body/i }).first();
      await origTab.waitFor({ state: 'visible', timeout: 12000 });
      await origTab.click();
      await waitForAjax(page, 500);
      await blurAndClearHover(page);
      const res = await captureDialog(page, dlg, this.output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },

  // =========================================================================
  // ITEM 10a: form-builder/database-services.md — UI screenshots
  // =========================================================================
  {
    id: 'fb-database-services-actions',
    group: 'refresh-wave5b',
    output: 'form-builder/images/fb-action-itemset-example-general.webp',
    description: 'Database services: Actions Editor (General & Response), Department dropdown, and pre-populated Employee fields',
    async run({ page, baseUrl, scale, keepPng }) {
      await loadFixtureIntoFb(page, baseUrl, DB_EMPLOYEE_FIXTURE, { viewport: { width: 1280, height: 1080 } });
      const dlg = await openAdvancedDialog(page, /\bActions\b/i);
      await page.waitForTimeout(400);
      // Select populate-departments on left sidebar if present
      const item = dlg.getByText('populate-departments').first();
      if (await item.count()) {
        await item.click();
        await waitForAjax(page, 500);
      }
      await blurAndClearHover(page);
      const r1 = await captureDialog(page, dlg, 'form-builder/images/fb-action-itemset-example-general.webp', { scale, keepPng });

      // Check if Service Response Actions tab exists (or Code tab / scrolled step view)
      const respTab = dlg.locator('.nav-tabs a:visible, .nav-tabs button:visible, [role="tab"]:visible').filter({ hasText: /Service Response Actions/i }).first();
      if (await respTab.count()) {
        await respTab.click();
        await waitForAjax(page, 500);
        await blurAndClearHover(page);
        await captureDialog(page, dlg, 'form-builder/images/fb-action-itemset-example-response.webp', { scale, keepPng });
      } else {
        // In 2026.1 unified visual editor, scroll the response steps area or capture Code/Visual
        const stepCard = dlg.locator('.fb-action-step, .fb-action-steps, [id*="action-steps"]').first();
        if (await stepCard.count()) {
          await stepCard.scrollIntoViewIfNeeded();
          await page.waitForTimeout(300);
          await captureElement(page, stepCard, 'form-builder/images/fb-action-itemset-example-response.webp', { scale, keepPng, padding: 10 });
        }
      }
      await closeAllDialogs(page);

      // Capture Employee pre-populated section in Test Web
      await captureFromTestWeb(page, '#employee-section', 'form-builder/images/fb-database-services-pre-population.webp', {
        scale,
        keepPng,
        pad: 10,
      });
      await closeAllDialogs(page);

      // Open searchable Department dropdown in Test Web so all 9 items show
      const testWebBtn = page.locator('.fr-buttons .fr-test-button button:visible, .fr-buttons button.fr-test-button:visible').first();
      await testWebBtn.click();
      await waitForAjax(page, 1000);
      const testDlg = page.locator('dialog[open]').last();
      const frame = testDlg.frameLocator('iframe').first();
      const picker = frame.locator('[id*="department-picker-control"]').first();
      await picker.waitFor({ state: 'visible', timeout: 15000 });
      await picker.scrollIntoViewIfNeeded();
      await picker.locator('.fr-select1-picker-trigger, button, .select2-selection').first().click();
      await page.waitForTimeout(500);
      const pickerBox = await picker.boundingBox();
      const ddBox = await frame.locator('.fr-select1-picker-popover, [role="listbox"], .select2-dropdown').first().boundingBox();
      const x = Math.max(0, Math.floor(Math.min(pickerBox.x, ddBox.x) - 10));
      const y = Math.max(0, Math.floor(pickerBox.y - 10));
      const right = Math.max(pickerBox.x + pickerBox.width, ddBox.x + ddBox.width) + 10;
      const bottom = ddBox.y + ddBox.height + 10;
      await postprocessClip(
        page,
        { x, y, width: Math.ceil(right - x), height: Math.ceil(bottom - y) },
        'form-builder/images/fb-database-services-dropdown.webp',
        { scale, keepPng }
      );
      await closeAllDialogs(page);
      return r1;
    },
  },

  // =========================================================================
  // ITEM 10b: form-builder/synchronize-repeated-content.md
  // =========================================================================
  {
    id: 'fb-sync-repeated-content',
    group: 'refresh-wave5b',
    output: 'form-builder/images/fb-sync-master.webp',
    description: 'Synchronized master-detail repeated content (Master, Paged Alice/Bob, and Unpaged Detail)',
    async run({ page, baseUrl, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, TRAVEL_NEW, {
        scheme: 'light',
        viewport: { width: 1280, height: 1000 },
        extraWaitMs: 900,
      });
      const grid = page.locator('[id*="master-grid"]').first();
      await grid.waitFor({ state: 'visible', timeout: 10000 });
      const nameInputs = grid.locator('[id*="traveler-name-control"] input');
      const dateInputs = grid.locator('[id*="traveler-birth-date-control"] input');
      await nameInputs.nth(0).fill('Alice');
      await nameInputs.nth(0).press('Tab');
      await dateInputs.nth(0).fill('7/8/1988');
      await dateInputs.nth(0).press('Tab');
      await waitForAjax(page, 400);
      await grid.locator('button.fr-grid-add, .fr-grid-add button, .fr-repeat-add button').first().click();
      await waitForAjax(page, 500);
      await nameInputs.nth(1).fill('Bob');
      await nameInputs.nth(1).press('Tab');
      await dateInputs.nth(1).fill('8/15/1990');
      await dateInputs.nth(1).press('Tab');
      await waitForAjax(page, 500);
      await blurAndClearHover(page);
      const r1 = await captureElement(page, '.xbl-fr-wizard', 'form-builder/images/fb-sync-master.webp', {
        scale,
        keepPng,
        padding: 12,
      });

      // Next -> Details for traveler Alice
      await page.locator('.xbl-fr-wizard .fr-wizard-next button:visible, .fr-wizard-next a:visible').first().click();
      await waitForAjax(page, 600);
      await page.locator('[id*="frequent-traveler-number-control"] input:visible').first().fill('T-d79c098200');
      await page.locator('[id*="gender-control"] label:visible').filter({ hasText: /^Female$/ }).first().click();
      await waitForAjax(page, 300);
      await page.locator('[id*="meal-control"] select:visible').first().selectOption({ label: 'Vegetarian lacto-ovo' });
      await page.locator('[id*="comment-control"] textarea:visible').first().fill("I'd prefer to be seated without a person in the middle.");
      await page.locator('[id*="comment-control"] textarea:visible').first().press('Tab');
      await waitForAjax(page, 400);
      await blurAndClearHover(page);
      await captureElement(page, '.xbl-fr-wizard', 'form-builder/images/fb-sync-detail-paging-alice.webp', {
        scale,
        keepPng,
        padding: 12,
      });

      // Next -> Details for traveler Bob
      await page.locator('.xbl-fr-wizard .fr-wizard-next button:visible, .fr-wizard-next a:visible').first().click();
      await waitForAjax(page, 600);
      await page.locator('[id*="frequent-traveler-number-control"] input:visible').first().fill('T-d936a1711c');
      await page.locator('[id*="gender-control"] label:visible').filter({ hasText: /^Male$/ }).first().click();
      await waitForAjax(page, 300);
      await page.locator('[id*="meal-control"] select:visible').first().selectOption({ label: 'Japanese' });
      await waitForAjax(page, 400);
      await blurAndClearHover(page);
      await captureElement(page, '.xbl-fr-wizard', 'form-builder/images/fb-sync-detail-paging-bob.webp', {
        scale,
        keepPng,
        padding: 12,
      });

      // Unpaged detail view: publish a temporary unpaged copy `orbeon-screenshots/travel-unpaged` or use Test Web without page-size="1"
      const travelXmlPath = '/Users/ebruchez/Orbeon/orbeon-forms-pe/data/orbeon/fr/orbeon-features/travel/form/form.xhtml';
      const unpagedXml = fs
        .readFileSync(travelXmlPath, 'utf8')
        .replace(/<application-name>orbeon-features<\/application-name>/, '<application-name>orbeon-screenshots</application-name>')
        .replace(/<form-name>travel<\/form-name>/, '<form-name>travel-unpaged</form-name>')
        .replace(/<thumbnail[\s\S]*?<\/thumbnail>/, '')
        .replace(/subsections-nav="true"/g, 'subsections-nav="false"')
        .replace(/page-size="1"/g, '')
        .replace(/<wizard-mode>strict<\/wizard-mode>/, '<wizard-mode>free</wizard-mode>');
      await loadXmlIntoFb(page, baseUrl, unpagedXml, {
        seedPath: '/fr/orbeon/builder/new?fr-app=orbeon-screenshots&fr-form=travel-unpaged&fr-title=Travel',
        viewport: { width: 1280, height: 1180 },
      });
      await page.locator('.fr-buttons .fr-publish-button button:visible').first().click();
      await waitForAjax(page, 700);
      await page.locator('dialog[open] button:visible').filter({ hasText: /^Publish$/i }).last().click();
      await waitForAjax(page, 1800);
      await closeAllDialogs(page);

      await gotoOrbeon(page, baseUrl, '/fr/orbeon-screenshots/travel-unpaged/new', {
        scheme: 'light',
        viewport: { width: 1280, height: 1200 },
        extraWaitMs: 900,
      });
      const ug = page.locator('[id*="master-grid"]').first();
      const uni = ug.locator('[id*="traveler-name-control"] input');
      const udi = ug.locator('[id*="traveler-birth-date-control"] input');
      await uni.nth(0).fill('Alice');
      await uni.nth(0).press('Tab');
      await udi.nth(0).fill('7/8/1988');
      await udi.nth(0).press('Tab');
      await waitForAjax(page, 500);
      await ug.locator('button.fr-grid-add, .fr-grid-add button, .fr-repeat-add button').first().click();
      await waitForAjax(page, 600);
      await uni.nth(1).fill('Bob');
      await uni.nth(1).press('Tab');
      await udi.nth(1).fill('8/15/1990');
      await udi.nth(1).press('Tab');
      await waitForAjax(page, 600);
      await page.locator('.xbl-fr-wizard .fr-wizard-next button:visible, .fr-wizard-next a:visible').first().click();
      await waitForAjax(page, 800);
      const ftn = page.locator('[id*="frequent-traveler-number-control"] input:visible');
      await ftn.nth(0).fill('T-d79c098200');
      await ftn.nth(1).fill('T-d936a1711c');
      const genders = page.locator('.xbl-fr-open-select1[id*="gender-control"]');
      await genders.nth(0).locator('label').filter({ hasText: /^Female$/ }).first().click();
      await waitForAjax(page, 250);
      await genders.nth(1).locator('label').filter({ hasText: /^Male$/ }).first().click();
      await waitForAjax(page, 250);
      const meals = page.locator('[id*="meal-control"] select:visible');
      await meals.nth(0).selectOption({ label: 'Vegetarian lacto-ovo' });
      await meals.nth(1).selectOption({ label: 'Japanese' });
      await page.locator('[id*="comment-control"] textarea:visible').nth(0).fill("I'd prefer to be seated without a person in the middle.");
      await waitForAjax(page, 400);
      await blurAndClearHover(page);
      await captureElement(page, '.xbl-fr-wizard', 'form-builder/images/fb-sync-detail.webp', {
        scale,
        keepPng,
        padding: 12,
      });
      return r1;
    },
  },

  // =========================================================================
  // ITEM 11: form-builder/action-syntax-examples.md — Nobel Prizes
  // =========================================================================
  {
    id: 'fb-action-syntax-nobel',
    group: 'refresh-wave5b',
    output: 'form-builder/images/fb-action-syntax-nobel-form.webp',
    description: 'Action syntax examples: Nobel Prize form in Form Builder, HTTP service dialog, and runtime result',
    async run({ page, baseUrl, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, NOBEL_FB, {
        scheme: 'light',
        viewport: { width: 1280, height: 960 },
        extraWaitMs: 900,
      });
      await closeAllDialogs(page);
      await blurAndClearHover(page);
      const r1 = await captureUnion(
        page,
        ['.fb-main-inner .navbar, .fb-main-inner .fb-form-header', '.fb-main-inner .xbl-fr-section'],
        'form-builder/images/fb-action-syntax-nobel-form.webp',
        { scale, keepPng, padding: 14 }
      );

      // Open HTTP Services dialog -> get-nobel-prizes
      const dlg = await openAdvancedDialog(page, /HTTP Services/i);
      const nobelSvc = dlg.getByText('get-nobel-prizes').first();
      if (await nobelSvc.count()) {
        await nobelSvc.click();
        await waitForAjax(page, 400);
      }
      await blurAndClearHover(page);
      await captureDialog(page, dlg, 'form-builder/images/fb-action-syntax-nobel-service.webp', {
        scale,
        keepPng,
      });
      await closeAllDialogs(page);

      // Runtime Nobel Prize winners result
      await gotoOrbeon(page, baseUrl, NOBEL_NEW, {
        scheme: 'light',
        viewport: { width: 1280, height: 1900 },
        extraWaitMs: 2500,
      });
      await page.waitForFunction(
        () => Array.from(document.querySelectorAll('input')).some((i) => i.value && i.value.includes('Chemistry')),
        { timeout: 15000 }
      );
      await page.waitForTimeout(400);
      await page.evaluate(() => {
        document.activeElement?.blur?.();
        const btns = document.querySelector('.fr-buttons');
        if (btns) btns.style.display = 'none';
      });
      await page.mouse.move(5, 5);
      await page.waitForTimeout(200);
      const sec = page.locator('.xbl-fr-section').first();
      const box = await sec.boundingBox();
      await postprocessClip(
        page,
        {
          x: Math.max(0, Math.floor(box.x - 10)),
          y: Math.max(0, Math.floor(box.y - 10)),
          width: Math.ceil(box.width + 20),
          height: Math.min(Math.ceil(box.height + 20), 1820),
        },
        'form-builder/images/fb-action-syntax-nobel-result.webp',
        { scale, keepPng }
      );
      return r1;
    },
  },

  // =========================================================================
  // ITEM 12: form-builder/field-level-encryption.md — SSN Control Settings (Advanced tab)
  // =========================================================================
  {
    id: 'fb-field-level-encryption-ssn',
    group: 'refresh-wave5b',
    output: 'form-builder/images/fb-field-level-encryption-ssn.webp',
    description: 'Control Settings dialog Advanced tab with Encrypt data at rest checked on SSN field',
    async run({ page, baseUrl, scale, keepPng }) {
      const ssnXml = `<xh:html xmlns:xh="http://www.w3.org/1999/xhtml" xmlns:xf="http://www.w3.org/2002/xforms" xmlns:xs="http://www.w3.org/2001/XMLSchema" xmlns:xxf="http://orbeon.org/oxf/xml/xforms" xmlns:fr="http://orbeon.org/oxf/xml/form-runner" xmlns:fb="http://orbeon.org/oxf/xml/form-builder">
  <xh:head>
    <xh:title>Taxpayer Info</xh:title>
    <xf:model id="fr-form-model" xxf:expose-xpath-types="true" xxf:analysis.calculate="true">
      <xf:instance id="fr-form-instance" xxf:exclude-result-prefixes="#all" xxf:index="id"><form><my-section><ssn/></my-section></form></xf:instance>
      <xf:bind id="fr-form-binds" ref="instance('fr-form-instance')">
        <xf:bind id="my-section-bind" name="my-section" ref="my-section">
          <xf:bind id="ssn-bind" name="ssn" ref="ssn" fr:encrypt="true"/>
        </xf:bind>
      </xf:bind>
      <xf:instance id="fr-form-metadata" xxf:readonly="true" xxf:exclude-result-prefixes="#all"><metadata><application-name>orbeon-screenshots</application-name><form-name>encryption-ssn</form-name><title xml:lang="en">Taxpayer Info</title></metadata></xf:instance>
      <xf:instance id="fr-form-attachments" xxf:exclude-result-prefixes="#all"><attachments/></xf:instance>
      <xf:instance id="fr-form-resources" xxf:readonly="false" xxf:exclude-result-prefixes="#all"><resources><resource xml:lang="en"><my-section><label>Taxpayer</label></my-section><ssn><label>SSN</label><hint/></ssn></resource></resources></xf:instance>
    </xf:model>
  </xh:head>
  <xh:body><fr:view><fr:body><fr:section id="my-section-section" bind="my-section-bind"><xf:label ref="$form-resources/my-section/label"/><fr:grid id="grid-1-grid"><fr:c y="1" x="1" w="6"><xf:input id="ssn-control" bind="ssn-bind" appearance="character-counter"><xf:label ref="$form-resources/ssn/label"/></xf:input></fr:c></fr:grid></fr:section></fr:body></fr:view></xh:body>
</xh:html>`;
      await loadXmlIntoFb(page, baseUrl, ssnXml, { viewport: { width: 1280, height: 960 } });
      await page.locator('.fb-main-inner [id*="ssn-control"]').first().hover();
      await page.waitForTimeout(250);
      await page.locator('.fb-control-edit-details:visible').first().click();
      await waitForAjax(page, 600);
      const dlg = page.locator('dialog[open]').last();
      await dlg.locator('.nav-tabs a:visible, .nav-tabs button:visible, [role="tab"]:visible').filter({ hasText: /^Advanced$/i }).first().click();
      await waitForAjax(page, 500);
      const encCb = dlg.locator('label').filter({ hasText: /Encrypt data at rest/i }).first();
      const encInput = encCb.locator('input[type="checkbox"]');
      if ((await encInput.count()) && !(await encInput.isChecked())) {
        await encCb.click();
        await waitForAjax(page, 400);
      }
      await blurAndClearHover(page);
      const res = await captureDialog(page, dlg, this.output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },

  // =========================================================================
  // ITEM 13a: form-builder/section-templates.md
  // =========================================================================
  {
    id: 'fb-section-templates-suite',
    group: 'refresh-wave5b',
    output: 'form-builder/images/fb-section-template-library.webp',
    description: 'Section templates: library definition, usage in Form Builder, Form Runner view, unmerged with gutter icons, and merged editable state',
    async run({ page, baseUrl, scale, keepPng }) {
      // 1. Defining a section template in _/library
      await gotoOrbeon(page, baseUrl, GLOBAL_LIB_FB, {
        scheme: 'light',
        viewport: { width: 1280, height: 960 },
        extraWaitMs: 900,
      });
      await closeAllDialogs(page);
      await blurAndClearHover(page);
      const r1 = await captureElement(page, '.fb-main-inner .xbl-fr-section', 'form-builder/images/fb-section-template-library.webp', {
        scale,
        keepPng,
        padding: 12,
      });

      // 2. Insert US address twice into a fresh form
      await gotoOrbeon(page, baseUrl, '/fr/orbeon/builder/new?fr-app=orbeon-screenshots&fr-form=addr-demo&fr-title=Order+Addresses', {
        scheme: 'light',
        viewport: { width: 1280, height: 1180 },
        extraWaitMs: 1100,
      });
      await closeAllDialogs(page);
      const usAddrBtn = page.locator('.fb-toolbox button:visible').filter({ hasText: /US address/i }).first();
      await usAddrBtn.scrollIntoViewIfNeeded();
      await usAddrBtn.click();
      await waitForAjax(page, 800);
      await usAddrBtn.click();
      await waitForAjax(page, 800);

      // Delete initial empty "Untitled Section"
      const firstSec = page.locator('.fb-main-inner .xbl-fr-section').first();
      await firstSec.hover({ force: true, position: { x: 40, y: 18 } });
      await page.waitForTimeout(300);
      const delBtn = page.locator('.fb-container-delete:visible, .fb-section-delete:visible').first();
      if (await delBtn.count()) {
        await delBtn.click();
        await waitForAjax(page, 400);
        const confirmYes = page.locator('dialog[open] button.btn-primary:visible, dialog[open] button:visible').filter({ hasText: /^Yes$|^Delete$|^OK$|^Confirm$/i }).last();
        if (await confirmYes.count()) {
          await confirmYes.click();
          await waitForAjax(page, 500);
        }
      }

      // Rename the 2 inserted section templates via their click interceptor
      const sections = page.locator('.fb-main-inner .xbl-fr-section');
      for (const [idx, newTitle] of [
        [0, 'Shipping Address'],
        [1, 'Billing Address'],
      ]) {
        const sec = sections.nth(idx);
        const interceptor = sec.locator('.fb-section-label-editor-click-interceptor, .fr-section-title').first();
        await interceptor.click({ force: true });
        await page.waitForTimeout(300);
        const titleInput = page.locator('.fb-section-label-editor input:visible, .fb-main-inner .fr-section-title input:visible').first();
        if (await titleInput.count()) {
          await titleInput.fill(newTitle);
          await titleInput.press('Enter');
          await waitForAjax(page, 400);
        }
      }

      await blurAndClearHover(page);
      await captureUnion(
        page,
        ['.fb-main-inner .xbl-fr-section:nth-of-type(1)', '.fb-main-inner .xbl-fr-section:nth-of-type(2)'],
        'form-builder/images/fb-section-template-use.webp',
        { scale, keepPng, padding: 12 }
      );

      // 3. Section templates in Form Runner (via Test Web)
      await captureFromTestWeb(page, '.fr-body', 'form-runner/images/fr-section-template.webp', {
        scale,
        keepPng,
        pad: 10,
      });
      await closeAllDialogs(page);

      // 4. Unmerged section template with left gutter Merge icon visible
      const sec0 = page.locator('.fb-main-inner .xbl-fr-section').first();
      await sec0.hover({ force: true, position: { x: 40, y: 18 } });
      await page.waitForTimeout(350);
      const mergeIcon = page.locator('.fb-container-merge:visible').first();
      const sBox = await sec0.boundingBox();
      const gBox = (await mergeIcon.count()) ? await mergeIcon.boundingBox() : null;
      const ux = Math.max(0, Math.floor((gBox ? Math.min(gBox.x, sBox.x) : sBox.x - 42) - 10));
      const uy = Math.max(0, Math.floor(sBox.y - 10));
      const ur = Math.ceil(sBox.x + sBox.width + 10);
      const ub = Math.ceil(sBox.y + sBox.height + 10);
      await postprocessClip(page, { x: ux, y: uy, width: ur - ux, height: ub - uy }, 'form-builder/images/fb-section-template-unmerged.webp', {
        scale,
        keepPng,
      });

      // 5. Merge the section template and capture merged editable state
      await mergeIcon.click();
      await waitForAjax(page, 600);
      await page.locator('dialog[open] button.btn-primary:visible, dialog[open] button:visible').filter({ hasText: /^Merge$|^Apply$/i }).last().click();
      await waitForAjax(page, 800);
      const mergedSec = page.locator('.fb-main-inner .xbl-fr-section').first();
      await mergedSec.locator('.fr-grid-td').first().click({ force: true });
      await page.waitForTimeout(300);
      const msBox = await mergedSec.boundingBox();
      await postprocessClip(
        page,
        {
          x: Math.max(0, Math.floor(msBox.x - 42)),
          y: Math.max(0, Math.floor(msBox.y - 10)),
          width: Math.ceil(msBox.width + 52),
          height: Math.ceil(msBox.height + 20),
        },
        'form-builder/images/fb-section-template-merged.webp',
        { scale, keepPng }
      );
      return r1;
    },
  },

  {
    id: 'fb-section-templates-v2',
    group: 'refresh-wave5b',
    output: 'form-builder/images/fb-section-templates-v2.webp',
    description: 'Toolbox showing ACME Library Version 2 selector and section templates',
    async run({ page, baseUrl, scale, keepPng }) {
      // Ensure acme/library v2 is published with 4 templates
      const v2Xml = `<xh:html xmlns:xh="http://www.w3.org/1999/xhtml" xmlns:xf="http://www.w3.org/2002/xforms" xmlns:xs="http://www.w3.org/2001/XMLSchema" xmlns:xxf="http://orbeon.org/oxf/xml/xforms" xmlns:fr="http://orbeon.org/oxf/xml/form-runner" xmlns:fb="http://orbeon.org/oxf/xml/form-builder">
  <xh:head><xh:title>ACME Library</xh:title>
    <xf:model id="fr-form-model" xxf:expose-xpath-types="true" xxf:analysis.calculate="true">
      <xf:instance id="fr-form-instance" xxf:exclude-result-prefixes="#all" xxf:index="id"><form><acme-address><street/></acme-address><acme-item><item/></acme-item><acme-payment><card/></acme-payment><acme-comments><note/></acme-comments></form></xf:instance>
      <xf:bind id="fr-form-binds" ref="instance('fr-form-instance')">
        <xf:bind id="acme-address-bind" name="acme-address" ref="acme-address"><xf:bind id="street-bind" name="street" ref="street"/></xf:bind>
        <xf:bind id="acme-item-bind" name="acme-item" ref="acme-item"><xf:bind id="item-bind" name="item" ref="item"/></xf:bind>
        <xf:bind id="acme-payment-bind" name="acme-payment" ref="acme-payment"><xf:bind id="card-bind" name="card" ref="card"/></xf:bind>
        <xf:bind id="acme-comments-bind" name="acme-comments" ref="acme-comments"><xf:bind id="note-bind" name="note" ref="note"/></xf:bind>
      </xf:bind>
      <xf:instance id="fr-form-metadata" xxf:readonly="true" xxf:exclude-result-prefixes="#all"><metadata><application-name>acme</application-name><form-name>library</form-name><title xml:lang="en">ACME Library</title></metadata></xf:instance>
      <xf:instance id="fr-form-attachments" xxf:exclude-result-prefixes="#all"><attachments/></xf:instance>
      <xf:instance id="fr-form-resources" xxf:readonly="false" xxf:exclude-result-prefixes="#all"><resources><resource xml:lang="en">
        <acme-address><label>ACME Address</label></acme-address><street><label>Street</label><hint/></street>
        <acme-item><label>ACME Item</label></acme-item><item><label>Item</label><hint/></item>
        <acme-payment><label>ACME Payment</label></acme-payment><card><label>Card</label><hint/></card>
        <acme-comments><label>ACME Comments</label></acme-comments><note><label>Note</label><hint/></note>
      </resource></resources></xf:instance>
    </xf:model>
  </xh:head>
  <xh:body><fr:view><fr:body>
    <fr:section id="acme-address-section" bind="acme-address-bind"><xf:label ref="$form-resources/acme-address/label"/><fr:grid id="g1-grid"><fr:c y="1" x="1" w="6"><xf:input id="street-control" bind="street-bind"><xf:label ref="$form-resources/street/label"/></xf:input></fr:c></fr:grid></fr:section>
    <fr:section id="acme-item-section" bind="acme-item-bind"><xf:label ref="$form-resources/acme-item/label"/><fr:grid id="g2-grid"><fr:c y="1" x="1" w="6"><xf:input id="item-control" bind="item-bind"><xf:label ref="$form-resources/item/label"/></xf:input></fr:c></fr:grid></fr:section>
    <fr:section id="acme-payment-section" bind="acme-payment-bind"><xf:label ref="$form-resources/acme-payment/label"/><fr:grid id="g3-grid"><fr:c y="1" x="1" w="6"><xf:input id="card-control" bind="card-bind"><xf:label ref="$form-resources/card/label"/></xf:input></fr:c></fr:grid></fr:section>
    <fr:section id="acme-comments-section" bind="acme-comments-bind"><xf:label ref="$form-resources/acme-comments/label"/><fr:grid id="g4-grid"><fr:c y="1" x="1" w="6"><xf:input id="note-control" bind="note-bind"><xf:label ref="$form-resources/note/label"/></xf:input></fr:c></fr:grid></fr:section>
  </fr:body></fr:view></xh:body>
</xh:html>`;
      await loadXmlIntoFb(page, baseUrl, v2Xml, {
        seedPath: '/fr/orbeon/builder/new?fr-app=acme&fr-form=library&fr-title=ACME+Library',
        viewport: { width: 1280, height: 960 },
      });
      await page.locator('.fr-buttons .fr-publish-button button:visible').first().click();
      await waitForAjax(page, 800);
      const pubDlg = page.locator('dialog[open]').last();
      const verSel = pubDlg.locator('select:visible').first();
      if (await verSel.count()) {
        const opts = await verSel.locator('option').allTextContents();
        const nextOpt = opts.find((t) => /next|new|2/i.test(t));
        if (nextOpt) {
          await verSel.selectOption({ label: nextOpt });
          await waitForAjax(page, 400);
        }
      }
      await pubDlg.locator('button.btn-primary:visible, button:visible').filter({ hasText: /^Publish$/i }).last().click();
      await waitForAjax(page, 1800);
      await closeAllDialogs(page);

      await gotoOrbeon(page, baseUrl, '/fr/orbeon/builder/new?fr-app=acme&fr-form=order-demo&fr-title=ACME+Order', {
        scheme: 'light',
        viewport: { width: 1280, height: 1000 },
        extraWaitMs: 1100,
      });
      await closeAllDialogs(page);
      await openToolboxTab(page, /^Controls$/i);
      const acmeGroup = page.locator('.fb-toolbox .fb-tools').filter({ hasText: /ACME Library/i }).first();
      await acmeGroup.waitFor({ state: 'visible', timeout: 10000 });
      const verSelect = acmeGroup.locator('select:visible').first();
      if (await verSelect.count()) {
        const opts = await verSelect.locator('option').allTextContents();
        const v2 = opts.find((t) => /2/.test(t));
        if (v2) {
          await verSelect.selectOption({ label: v2 });
          await waitForAjax(page, 900);
        }
      }
      await acmeGroup.scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      await blurAndClearHover(page);
      return captureElement(page, acmeGroup, this.output, { scale, keepPng, padding: 10 });
    },
  },

  // =========================================================================
  // ITEM 13b: form-builder/template-syntax.md
  // =========================================================================
  {
    id: 'fb-template-syntax-suite',
    group: 'refresh-wave5b',
    output: 'form-builder/images/fb-template-parameter-links-example.webp',
    description: 'Template syntax: Email links, Link editor, Dynamic label settings & runtime, Email Subject',
    async run({ page, baseUrl, scale, keepPng }) {
      await loadFixtureIntoFb(page, baseUrl, TEMPLATE_SYNTAX_FIXTURE, { viewport: { width: 1280, height: 960 } });

      // 1. Dynamic label Control Settings (Label / Hint / Help tab)
      await page.locator('.fb-main-inner [id*="confirm-name-control"]').first().hover();
      await page.waitForTimeout(250);
      await page.locator('.fb-control-edit-details:visible').first().click();
      await waitForAjax(page, 600);
      const ctrlDlg = page.locator('dialog[open]').last();
      await ctrlDlg.locator('.nav-tabs a:visible, .nav-tabs button:visible, [role="tab"]:visible').filter({ hasText: /Label/i }).first().click();
      await waitForAjax(page, 500);
      await blurAndClearHover(page);
      await captureDialog(page, ctrlDlg, 'form-builder/images/fb-control-settings-label-dynamic.webp', { scale, keepPng });
      await closeAllDialogs(page);

      // 2. Dynamic label at runtime (tightly cropped to Name + Yes/No controls)
      const testWebBtn2 = page.locator('.fr-buttons .fr-test-button button:visible, .fr-buttons button.fr-test-button:visible').first();
      await testWebBtn2.click();
      await waitForAjax(page, 1000);
      const testDlg2 = page.locator('dialog[open]').last();
      const frame2 = testDlg2.frameLocator('iframe').first();
      const nameCtrl = frame2.locator('[id*="name-control"]').first();
      const confirmCtrl = frame2.locator('[id*="confirm-name-control"]').first();
      await nameCtrl.waitFor({ state: 'visible', timeout: 15000 });
      await frame2.locator('body').evaluate(() => document.activeElement?.blur?.());
      await page.waitForTimeout(300);
      const b1 = await nameCtrl.boundingBox();
      const b2 = await confirmCtrl.boundingBox();
      const tx = Math.max(0, Math.floor(Math.min(b1.x, b2.x) - 14));
      const ty = Math.max(0, Math.floor(b1.y - 12));
      const tr = Math.ceil(Math.max(b1.x + b1.width, b2.x + b2.width) + 14);
      const tb = Math.ceil(b2.y + b2.height + 14);
      await postprocessClip(page, { x: tx, y: ty, width: tr - tx, height: tb - ty }, 'form-builder/images/fb-control-settings-label-dynamic-runtime.webp', {
        scale,
        keepPng,
      });
      await closeAllDialogs(page);

      // 3. Email Body with Links in Email Templates
      const emailDlg = await openAdvancedDialog(page, /Email Templates/i);
      await page.waitForTimeout(900); // wait for TinyMCE
      await blurAndClearHover(page);
      const r1 = await captureDialog(page, emailDlg, 'form-builder/images/fb-template-parameter-links-example.webp', {
        scale,
        keepPng,
      });

      // 4. TinyMCE Insert/Edit Link dialog (click inside inline TinyMCE editor so toolbar appears)
      const editableBody = emailDlg.locator('.mce-content-body, [contenteditable="true"]').first();
      if (await editableBody.count()) {
        const linkInBody = editableBody.locator('a').first();
        if (await linkInBody.count()) {
          await linkInBody.click();
        } else {
          await editableBody.click();
        }
        await page.waitForTimeout(500);
      } else {
        const mceFrame = emailDlg.frameLocator('.tox-edit-area__iframe').first();
        const linkEl = mceFrame.locator('a').first();
        if (await linkEl.count()) {
          await linkEl.click();
          await page.waitForTimeout(500);
        }
      }
      const linkBtn = page.locator('button[aria-label*="Insert/edit link"]:visible, button[title*="Insert/edit link"]:visible, button[data-mce-name="link"]:visible').first();
      if (await linkBtn.count()) {
        await linkBtn.click();
        await page.waitForTimeout(500);
        const toxDlg = page.locator('.tox-dialog:visible').first();
        if (await toxDlg.count()) {
          await captureElement(page, toxDlg, 'form-builder/images/fb-template-parameter-link-editor.webp', {
            scale,
            keepPng,
            padding: 8,
          });
          await page.keyboard.press('Escape');
          await page.waitForTimeout(300);
        }
      }
      await closeAllDialogs(page);

      // 5. Email Subject on orbeon-demos/bookshelf
      await gotoOrbeon(page, baseUrl, BOOKSHELF_FB, {
        scheme: 'light',
        viewport: { width: 1280, height: 960 },
        extraWaitMs: 900,
      });
      await closeAllDialogs(page);
      const bkEmailDlg = await openAdvancedDialog(page, /Email Templates/i);
      await page.waitForTimeout(600);
      await blurAndClearHover(page);
      await captureDialog(page, bkEmailDlg, 'form-builder/images/fb-email-settings-subject.webp', { scale, keepPng });
      await closeAllDialogs(page);
      return r1;
    },
  },

  // =========================================================================
  // ITEM 13c: form-builder/integration.md — New Form Dialog with Error
  // =========================================================================
  {
    id: 'fb-new-form-dialog-error',
    group: 'refresh-wave5b',
    output: 'form-builder/images/fb-new-form-dialog-error.webp',
    description: 'New Form dialog showing validation error when invalid URL parameters are passed',
    async run({ page, baseUrl, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon/builder/new?fr-app=acme&fr-form=o/rder&fr-title=This+is+a+wonderful+form!', {
        scheme: 'light',
        viewport: { width: 1280, height: 960 },
        extraWaitMs: 1100,
      });
      const dlg = page.locator('dialog[open]').last();
      await dlg.waitFor({ state: 'visible', timeout: 10000 });
      const setNameBtn = dlg.locator('button:visible').filter({ hasText: /Set Form Name/i }).first();
      if (await setNameBtn.count()) {
        await setNameBtn.click();
        await waitForAjax(page, 500);
      }
      const formNameInput = dlg.locator('[id*="fb-form-name-input"] input:visible').first();
      if (await formNameInput.count()) {
        await formNameInput.click();
        await formNameInput.press('Tab');
        await waitForAjax(page, 400);
        await formNameInput.focus();
      }
      await page.waitForTimeout(300);
      const res = await captureDialog(page, dlg, this.output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },

  // =========================================================================
  // ITEM 13d: form-builder/metadata.md — Custom Control Settings (Number control)
  // =========================================================================
  {
    id: 'fb-metadata-custom-settings',
    group: 'refresh-wave5b',
    output: 'form-builder/images/fb-control-settings-custom-properties.webp',
    description: 'Control metadata: full Control Settings dialog with custom properties and cropped custom properties section',
    async run({ page, baseUrl, scale, keepPng }) {
      const numXml = `<xh:html xmlns:xh="http://www.w3.org/1999/xhtml" xmlns:xf="http://www.w3.org/2002/xforms" xmlns:xs="http://www.w3.org/2001/XMLSchema" xmlns:xxf="http://orbeon.org/oxf/xml/xforms" xmlns:fr="http://orbeon.org/oxf/xml/form-runner" xmlns:fb="http://orbeon.org/oxf/xml/form-builder">
  <xh:head>
    <xh:title>Measurements</xh:title>
    <xf:model id="fr-form-model" xxf:expose-xpath-types="true" xxf:analysis.calculate="true">
      <xf:instance id="fr-form-instance" xxf:exclude-result-prefixes="#all" xxf:index="id"><form><measurements><speed/></measurements></form></xf:instance>
      <xf:bind id="fr-form-binds" ref="instance('fr-form-instance')">
        <xf:bind id="measurements-bind" name="measurements" ref="measurements">
          <xf:bind id="speed-bind" name="speed" ref="speed" type="xf:decimal"/>
        </xf:bind>
      </xf:bind>
      <xf:instance id="fr-form-metadata" xxf:readonly="true" xxf:exclude-result-prefixes="#all"><metadata><application-name>orbeon-screenshots</application-name><form-name>metadata-number</form-name><title xml:lang="en">Measurements</title></metadata></xf:instance>
      <xf:instance id="fr-form-attachments" xxf:exclude-result-prefixes="#all"><attachments/></xf:instance>
      <xf:instance id="fr-form-resources" xxf:readonly="false" xxf:exclude-result-prefixes="#all"><resources><resource xml:lang="en"><measurements><label>Measurements</label></measurements><speed><label>Speed</label><hint/></speed></resource></resources></xf:instance>
    </xf:model>
  </xh:head>
  <xh:body><fr:view><fr:body><fr:section id="measurements-section" bind="measurements-bind"><xf:label ref="$form-resources/measurements/label"/><fr:grid id="grid-1-grid"><fr:c y="1" x="1" w="6"><fr:number id="speed-control" bind="speed-bind" suffix="m/s" digits-after-decimal="2"><xf:label ref="$form-resources/speed/label"/></fr:number></fr:c></fr:grid></fr:section></fr:body></fr:view></xh:body>
</xh:html>`;
      await loadXmlIntoFb(page, baseUrl, numXml, { viewport: { width: 1280, height: 960 } });
      await page.locator('.fb-main-inner [id*="speed-control"]').first().hover();
      await page.waitForTimeout(250);
      await page.locator('.fb-control-edit-details:visible').first().click();
      await waitForAjax(page, 700);
      const dlg = page.locator('dialog[open]').last();
      await dlg.waitFor({ state: 'visible', timeout: 8000 });
      await blurAndClearHover(page);
      const r1 = await captureDialog(page, dlg, 'form-builder/images/fb-control-settings-custom-properties.webp', {
        scale,
        keepPng,
      });

      const customProps = dlg.locator('[id*="custom-properties"]:visible').first();
      if (await customProps.count()) {
        const box = await customProps.boundingBox();
        await postprocessClip(
          page,
          {
            x: Math.max(0, Math.floor(box.x - 10)),
            y: Math.max(0, Math.floor(box.y - 4)),
            width: Math.ceil(box.width + 20),
            height: Math.ceil(box.height + 14),
          },
          'form-builder/images/fb-metadata-custom-fields.webp',
          { scale, keepPng }
        );
      }
      await closeAllDialogs(page);
      return r1;
    },
  },

  // =========================================================================
  // ITEM 14: form-runner/feature/landing-page.md — Landing page navigation icon
  // =========================================================================
  {
    id: 'fr-landing-page-nav',
    group: 'refresh-wave5b',
    output: 'form-runner/images/fr-landing-page-nav.webp',
    description: 'Form Runner Summary page navbar highlighting direct link to the Landing page',
    async run({ page, baseUrl, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, BOOKSHELF_SUMMARY, {
        scheme: 'light',
        viewport: { width: 1380, height: 820 },
        extraWaitMs: 900,
      });
      await blurAndClearHover(page);
      await page.evaluate(() => {
        const homeLink =
          document.querySelector('.navbar .fr-home-link, .navbar a[href$="/fr/"], .navbar a[href*="/fr/?"], .navbar .fr-goto-home') ||
          document.querySelector('.navbar a:has(.fa-th), .navbar a:has(.fa-home)');
        if (!homeLink) return;
        const r = homeLink.getBoundingClientRect();
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('style', 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:99999;');
        const cy = r.top + r.height / 2;
        const tipX = r.left - 8;
        const tipY = cy + 6;
        const startX = tipX - 185;
        const startY = tipY + 62;
        svg.innerHTML = `
          <defs>
            <marker id="orbeon-arrow" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
              <path d="M0,1 L9,5 L0,9 z" fill="#e5484d"/>
            </marker>
            <filter id="orbeon-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="1" stdDeviation="2" flood-color="rgba(0,0,0,0.25)"/>
            </filter>
          </defs>
          <rect x="${r.left - 4}" y="${r.top - 4}" width="${r.width + 8}" height="${r.height + 8}" rx="6" fill="none" stroke="#e5484d" stroke-width="2.5"/>
          <line x1="${startX + 10}" y1="${startY - 6}" x2="${tipX}" y2="${tipY}" stroke="#e5484d" stroke-width="3.5" stroke-linecap="round" marker-end="url(#orbeon-arrow)" filter="url(#orbeon-shadow)"/>
          <rect x="${startX - 178}" y="${startY - 22}" width="190" height="32" rx="6" fill="#e5484d" filter="url(#orbeon-shadow)"/>
          <text x="${startX - 83}" y="${startY - 1}" text-anchor="middle" fill="#ffffff" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="14" font-weight="600">Landing page link</text>
        `;
        document.body.appendChild(svg);
      });
      await page.waitForTimeout(200);
      return postprocessClip(page, { x: 0, y: 0, width: 1380, height: 520 }, this.output, { scale, keepPng });
    },
  },

  // =========================================================================
  // ITEM 15a: form-runner/feature/forms-admin-page.md
  // =========================================================================
  {
    id: 'fr-admin-remote-and-ops',
    group: 'refresh-wave5b',
    output: 'form-runner/images/fr-admin-remote-server-credentials.webp',
    description: 'Forms Admin: Remote Server Credentials, Remote Push menu, Confirmation dialog, Unavailable badge, and Reindex finished',
    async run({ page, baseUrl, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, FORMS_ADMIN, {
        scheme: 'light',
        viewport: { width: 1360, height: 960 },
        extraWaitMs: 1200,
      });

      // 1. Remote Server Credentials dialog
      let dlg = page.locator('dialog[open]').last();
      if (!(await dlg.count())) {
        const remoteSelect = page.locator('select:visible').filter({ hasText: /Staging/i }).first();
        if (await remoteSelect.count()) {
          await remoteSelect.selectOption({ index: 1 }).catch(() => {});
          await waitForAjax(page, 600);
        }
      }
      dlg = page.locator('dialog[open]').last();
      let r1 = null;
      if (await dlg.count()) {
        await blurAndClearHover(page);
        r1 = await captureDialog(page, dlg, 'form-runner/images/fr-admin-remote-server-credentials.webp', {
          scale,
          keepPng,
        });
        // Fill credentials and connect to Staging (localhost:9095)
        const userInput = dlg.locator('input[type="text"]:visible').first();
        const passInput = dlg.locator('input[type="password"]:visible').first();
        if (await userInput.count()) await userInput.fill('admin');
        if (await passInput.count()) await passInput.fill('password');
        await waitForAjax(page, 300);
        const connectBtn = dlg.locator('button.btn-primary:visible, button:visible').filter({ hasText: /^Connect$/i }).last();
        await connectBtn.click();
        await waitForAjax(page, 2000);
        await closeAllDialogs(page);
      }

      // 2. Select first form row and open Operation menu
      const firstCb = page.locator('table tbody input[type="checkbox"]:visible').first();
      await firstCb.waitFor({ state: 'visible', timeout: 10000 });
      await firstCb.check();
      await waitForAjax(page, 500);
      const opBtn = page.locator('button:visible').filter({ hasText: /Operation/i }).first();
      await opBtn.click();
      await page.waitForTimeout(350);
      const toolbar = page.locator('button:visible').filter({ hasText: /Selected/i }).first();
      const opMenu = page.locator('.dropdown-menu:visible, ul.dropdown-menu:visible').first();
      const tbBox = await toolbar.boundingBox();
      const menuBox = (await opMenu.count()) ? await opMenu.boundingBox() : null;
      if (tbBox && menuBox) {
        const x = Math.max(0, Math.floor(tbBox.x - 12));
        const y = Math.max(0, Math.floor(tbBox.y - 12));
        const right = Math.max(tbBox.x + tbBox.width, menuBox.x + menuBox.width) + 280;
        const bottom = menuBox.y + menuBox.height + 24;
        await postprocessClip(
          page,
          { x, y, width: Math.min(Math.ceil(right - x), 1360 - x), height: Math.min(Math.ceil(bottom - y), 960 - y) },
          'form-runner/images/fr-admin-home-push.webp',
          { scale, keepPng }
        );
      }

      // 3. Click "Make unavailable local forms" -> capture Confirmation dialog -> confirm -> capture Unavailable badge -> restore
      const unavailItem = page.locator('.dropdown-menu:visible a:visible, .dropdown-menu:visible button:visible').filter({ hasText: /Make unavailable local/i }).first();
      if (await unavailItem.count()) {
        await unavailItem.click();
        await waitForAjax(page, 600);
        const confDlg = page.locator('dialog[open]').last();
        await confDlg.waitFor({ state: 'visible', timeout: 8000 });
        await blurAndClearHover(page);
        await captureDialog(page, confDlg, 'form-runner/images/fr-admin-home-confirmation.webp', {
          scale,
          keepPng,
        });
        await confDlg.locator('button.btn-primary:visible, .modal-footer button:visible').last().click();
        await waitForAjax(page, 1400);
        await blurAndClearHover(page);
        const tbl = page.locator('table.fr-summary-table, .fr-home-table, table').first();
        const tBox = await tbl.boundingBox();
        if (tBox) {
          await postprocessClip(
            page,
            {
              x: Math.max(0, Math.floor(tBox.x - 10)),
              y: Math.max(0, Math.floor(tBox.y - 60)),
              width: Math.min(Math.ceil(tBox.width + 20), 1360),
              height: Math.min(Math.ceil(tBox.height + 70), 540),
            },
            'form-runner/images/fr-admin-unavailable.webp',
            { scale, keepPng }
          );
        }
        // Restore availability
        const firstCb2 = page.locator('table tbody input[type="checkbox"]:visible').first();
        if (!(await firstCb2.isChecked())) {
          await firstCb2.check();
          await waitForAjax(page, 400);
        }
        await opBtn.click();
        await page.waitForTimeout(300);
        const availItem = page.locator('.dropdown-menu:visible a:visible, .dropdown-menu:visible button:visible').filter({ hasText: /Make available local/i }).first();
        if (await availItem.count()) {
          await availItem.click();
          await waitForAjax(page, 600);
          await page.locator('dialog[open]').last().locator('button.btn-primary:visible, .modal-footer button:visible').last().click();
          await waitForAjax(page, 1200);
        }
      }

      // 4. Reindex database(s) -> capture finished status
      const reindexBtn = page.locator('button:visible').filter({ hasText: /Reindex/i }).first();
      if (await reindexBtn.count()) {
        await reindexBtn.scrollIntoViewIfNeeded();
        await reindexBtn.click();
        await waitForAjax(page, 600);
        const reindexDlg = page.locator('dialog[open]').last();
        if (await reindexDlg.count()) {
          await reindexDlg.locator('button.btn-primary:visible, .modal-footer button:visible').last().click();
        }
        await page.waitForFunction(
          () => document.body.innerText.toLowerCase().includes('finished'),
          { timeout: 20000 }
        );
        await page.waitForTimeout(400);
        await blurAndClearHover(page);
        const reindexBtnNow = page.locator('button:visible').filter({ hasText: /Reindex/i }).first();
        const doneText = page.locator('span:visible, div:visible').filter({ hasText: /reindexing operation is finished/i }).last();
        if ((await reindexBtnNow.count()) && (await doneText.count())) {
          await captureUnion(page, [reindexBtnNow, doneText], 'form-runner/images/fr-admin-reindex-done.webp', {
            scale,
            keepPng,
            padding: 12,
            paddingBottom: 2,
          });
        }
      }
      return r1;
    },
  },

  // =========================================================================
  // ITEM 15b: form-runner/feature/summary-page.md — Search metadata + Bulk Edit
  // =========================================================================
  {
    id: 'fr-summary-search-created-last-modified',
    group: 'refresh-wave5b',
    output: 'form-runner/images/fr-summary-search-created-last-modified.webp',
    description: 'Summary page search options with Created, Created By, Last Modified, Last Modified By, and Workflow stage',
    async run({ page, baseUrl, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, SURVEY_SUMMARY, {
        scheme: 'light',
        viewport: { width: 1280, height: 900 },
        extraWaitMs: 900,
      });
      const showBtn = page.locator('button:visible').filter({ hasText: /Show Search Options/i }).first();
      if (await showBtn.count()) {
        await showBtn.click();
        await waitForAjax(page, 600);
      }
      const optionsBox = page.locator('.fr-search-options:visible, fieldset.fr-search-options:visible, .fr-summary-search-options:visible').first();
      await optionsBox.waitFor({ state: 'visible', timeout: 8000 });
      const selects = optionsBox.locator('select:visible');
      const count = await selects.count();
      for (let i = 0; i < count; i++) {
        const opts = await selects.nth(i).locator('option').allTextContents();
        if (opts.some((t) => /Last 30 days/i.test(t))) {
          if (i === 0) await selects.nth(i).selectOption({ label: opts.find((t) => /Last 30 days/i.test(t)) });
          else await selects.nth(i).selectOption({ label: opts.find((t) => /Yesterday/i.test(t)) });
          await waitForAjax(page, 300);
        }
      }
      await blurAndClearHover(page);
      return captureElement(page, optionsBox, this.output, {
        scale,
        keepPng,
        padding: 10,
        paddingTop: 2,
      });
    },
  },

  {
    id: 'fr-summary-bookshelf-bulk-edit',
    group: 'refresh-wave5b',
    output: 'form-runner/images/fr-summary-bookshelf-bulk-edit.webp',
    description: 'Bookshelf Summary page with Bulk Edit open and 2 rows selected',
    async run({ page, baseUrl, scale, keepPng }) {
      // Enable <fr:allow-bulk-edit/> on language-control in our disposable scratch SQLite DB, then restore
      const origXml = execFileSync(
        'sqlite3',
        [SCRATCH_SQLITE_DB, "SELECT xml FROM orbeon_form_definition WHERE app='orbeon-demos' AND form='bookshelf' ORDER BY last_modified_time DESC LIMIT 1;"],
        { encoding: 'utf8' }
      );
      let patched = false;
      if (origXml && !origXml.includes('allow-bulk-edit')) {
        execFileSync(
          'python3',
          [
            '-c',
            `
import sqlite3
conn = sqlite3.connect("${SCRATCH_SQLITE_DB}")
cur = conn.cursor()
cur.execute("SELECT rowid, xml FROM orbeon_form_definition WHERE app='orbeon-demos' AND form='bookshelf' ORDER BY last_modified_time DESC LIMIT 1")
rowid, xml = cur.fetchone()
if '<fr:summary-show></fr:summary-show>' in xml:
    # Enable allow-bulk-edit on genre-control (plain dropdown)
    idx = xml.find('id="genre-control"')
    if idx != -1:
        end = xml.find('</fr:index>', idx)
        new_xml = xml[:end] + '<fr:allow-bulk-edit/>' + xml[end:]
    else:
        new_xml = xml.replace('<fr:summary-show></fr:summary-show>', '<fr:summary-show></fr:summary-show><fr:allow-bulk-edit/>', 1)
elif '<fr:summary-show/>' in xml:
    new_xml = xml.replace('<fr:summary-show/>', '<fr:summary-show/><fr:allow-bulk-edit/>', 1)
else:
    new_xml = xml.replace('id="language-control"', 'id="language-control" class="fr-summary fr-search fr-allow-bulk-edit"', 1)
cur.execute("UPDATE orbeon_form_definition SET xml = ? WHERE rowid = ?", (new_xml, rowid))
conn.commit()
conn.close()
`,
          ],
          { stdio: 'inherit' }
        );
        patched = true;
      }
      try {
        await gotoOrbeon(page, baseUrl, BOOKSHELF_SUMMARY, {
          scheme: 'light',
          viewport: { width: 1360, height: 960 },
          extraWaitMs: 1000,
        });
        const cbs = page.locator('table tbody input[type="checkbox"]:visible');
        if ((await cbs.count()) >= 4) {
          await cbs.nth(1).check();
          await waitForAjax(page, 250);
          await cbs.nth(3).check();
          await waitForAjax(page, 350);
        }
        const bulkBtn = page.locator('#fr-bulk-edit-toggle button:visible, button:visible').filter({ hasText: /Show Bulk Edit/i }).first();
        await bulkBtn.waitFor({ state: 'visible', timeout: 8000 });
        await bulkBtn.click();
        await waitForAjax(page, 600);
        // Pick a Genre value in Bulk Edit so Apply button is active
        const bulkSelect = page.locator('.fr-bulk-edit select:visible, fieldset:has-text("Bulk edit") select:visible').first();
        if (await bulkSelect.count()) {
          const opts = await bulkSelect.locator('option').allTextContents();
          const pick = opts.find((t) => /Classics|Fiction/i.test(t));
          if (pick) {
            await bulkSelect.selectOption({ label: pick });
            await waitForAjax(page, 300);
          }
        }
        await blurAndClearHover(page);
        return await capturePage(page, this.output, { scale, keepPng, width: 1360, height: 900 });
      } finally {
        if (patched) {
          execFileSync(
            'python3',
            [
              '-c',
              `
import sqlite3
conn = sqlite3.connect("${SCRATCH_SQLITE_DB}")
cur = conn.cursor()
cur.execute("SELECT rowid, xml FROM orbeon_form_definition WHERE app='orbeon-demos' AND form='bookshelf' ORDER BY last_modified_time DESC LIMIT 1")
rowid, xml = cur.fetchone()
new_xml = xml.replace('<fr:allow-bulk-edit/>', '').replace(' fr-allow-bulk-edit', '')
cur.execute("UPDATE orbeon_form_definition SET xml = ? WHERE rowid = ?", (new_xml, rowid))
conn.commit()
conn.close()
`,
            ],
            { stdio: 'inherit' }
          );
        }
      }
    },
  },

  // =========================================================================
  // ITEM 15c: form-runner/feature/confirmation-page.md — All 4 screenshots
  // =========================================================================
  {
    id: 'confirmation-page-suite',
    group: 'refresh-wave5b',
    output: 'form-runner/images/confirmation-page-settings-templates.webp',
    description: 'Confirmation Page: Advanced tab, Settings Templates tab, Template parameters tab, and runtime Confirmation page',
    async run({ page, baseUrl, scale, keepPng }) {
      await loadFixtureIntoFb(page, baseUrl, ORDER_CONFIRMATION_FIXTURE, {
        seedPath: '/fr/orbeon/builder/new?fr-app=orbeon-screenshots&fr-form=order-confirmation&fr-title=Your+order',
        viewport: { width: 1280, height: 960 },
      });

      // 1. Advanced tab in Form Builder toolbox showing Confirmation Page
      await openToolboxTab(page, /^Advanced$/i);
      await blurAndClearHover(page);
      const advPanel = page.locator('.fb-toolbox').first();
      const advBox = await advPanel.boundingBox();
      await postprocessClip(
        page,
        {
          x: Math.max(0, Math.floor(advBox.x)),
          y: Math.max(0, Math.floor(advBox.y)),
          width: Math.ceil(advBox.width),
          height: Math.min(Math.ceil(advBox.height), 560),
        },
        'form-runner/images/advanced-tab.webp',
        { scale, keepPng }
      );

      // 2. Confirmation Page Settings -> Templates tab
      const dlg = await openAdvancedDialog(page, /Confirmation Page/i);
      await blurAndClearHover(page);
      const r1 = await captureDialog(page, dlg, 'form-runner/images/confirmation-page-settings-templates.webp', {
        scale,
        keepPng,
      });

      // 3. Template parameters tab
      await dlg.locator('.nav-tabs a:visible, .nav-tabs button:visible, [role="tab"]:visible').filter({ hasText: /Template parameters/i }).first().click();
      await waitForAjax(page, 500);
      await blurAndClearHover(page);
      await captureDialog(page, dlg, 'form-runner/images/confirmation-page-settings-template-params.webp', {
        scale,
        keepPng,
      });
      await closeAllDialogs(page);

      // 4. Publish order-confirmation and submit to reach the real 2026.1 Confirmation page
      await page.locator('.fr-buttons .fr-publish-button button:visible').first().click();
      await waitForAjax(page, 700);
      await page.locator('dialog[open] button:visible').filter({ hasText: /^Publish$/i }).last().click();
      await waitForAjax(page, 1800);
      await closeAllDialogs(page);

      await gotoOrbeon(page, baseUrl, '/fr/orbeon-screenshots/order-confirmation/new', {
        scheme: 'light',
        viewport: { width: 1180, height: 640 },
        extraWaitMs: 900,
      });
      await page.locator('.fr-submit-button button:visible, .fr-buttons button:visible').first().click();
      await waitForAjax(page, 2500);
      await page.locator('.xbl-fr-confirmation, h1, h2').filter({ hasText: /Your confirmation/i }).first().waitFor({ state: 'visible', timeout: 15000 });
      await page.waitForTimeout(500);
      await blurAndClearHover(page);
      const confBtn = page.locator('.xbl-fr-confirmation a:visible, .xbl-fr-confirmation button:visible').first();
      const bBox = (await confBtn.count()) ? await confBtn.boundingBox() : null;
      const clipH = bBox ? Math.min(Math.ceil(bBox.y + bBox.height + 40), 640) : 420;
      await postprocessClip(page, { x: 0, y: 0, width: 1180, height: clipH }, 'form-runner/images/confirmation-page-example.webp', {
        scale,
        keepPng,
      });
      return r1;
    },
  },
];
