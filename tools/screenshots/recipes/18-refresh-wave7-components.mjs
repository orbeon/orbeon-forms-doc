import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  gotoOrbeon,
  capturePage,
  captureElement,
  waitForAjax,
} from '../lib/capture.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONTENT_FILTER_FIXTURE = path.resolve(__dirname, '../fixtures/content-filter-demo.xhtml');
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

async function publishFixture(page, baseUrl, fixturePath) {
  const xml = fs.readFileSync(fixturePath, 'utf8');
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

  await page.locator('.fr-buttons .fr-publish-button button:visible').first().click();
  await waitForAjax(page, 700);
  const pubDlg = page.locator('dialog[open]').last();
  await pubDlg.waitFor({ state: 'visible', timeout: 10000 });
  await pubDlg.locator('button.btn-primary:visible, button:visible').filter({ hasText: /Publish/i }).last().click();
  await waitForAjax(page, 1800);
  await closeAllDialogs(page);
}

export const shots = [
  {
    id: 'wave7-content-filter-form-runner',
    group: 'refresh-wave7',
    output: 'form-runner/component/images/content-filter-form-runner.webp',
    description: 'Content Filter component in Form Runner 2026.1 with wavy red underlines and validation alert',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      if (context) await context.setExtraHTTPHeaders(ADMIN_HEADERS);
      await publishFixture(page, baseUrl, CONTENT_FILTER_FIXTURE);

      await gotoOrbeon(page, baseUrl, '/fr/orbeon-screenshots/content-filter-demo/new', {
        scheme: 'light',
        viewport: { width: 1200, height: 640 },
        extraWaitMs: 800,
      });

      const ta = page.locator('[id*="comment-control"] textarea:visible, .xbl-fr-content-filter textarea:visible').first();
      await ta.waitFor({ state: 'visible', timeout: 10000 });
      await ta.click();
      await ta.fill('This is a xxx bad word. This xxx too.');
      await ta.press('Tab');
      await waitForAjax(page, 900);

      // Dismiss any validation modal if present so the wavy red underlines and error summary are unobstructed
      const doubleCheck = page.locator('dialog[open] button:visible').filter({ hasText: /Double Check|OK|Close/i }).first();
      if (await doubleCheck.count()) {
        await doubleCheck.click();
        await waitForAjax(page, 400);
      }

      // Hide XForms Inspector bar if enabled globally on the test server
      await page.evaluate(() => {
        document.querySelectorAll('.fr-xforms-inspector').forEach((el) => {
          el.style.display = 'none';
        });
      });

      await blurAndClearHover(page);
      return capturePage(page, output, {
        width: 1200,
        height: 500,
        fullPage: false,
        scale,
        keepPng,
      });
    },
  },
  {
    id: 'wave7-xforms-inspector',
    group: 'refresh-wave7',
    output: 'form-runner/component/images/xbl-xforms-inspector.webp',
    description: 'XForms Inspector component in 2026.1 theme inspecting fr-form-model / fr-form-instance on Bookshelf',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      if (context) await context.setExtraHTTPHeaders(ADMIN_HEADERS);

      await gotoOrbeon(page, baseUrl, '/fr/orbeon-demos/bookshelf/new', {
        scheme: 'light',
        viewport: { width: 1280, height: 820 },
        extraWaitMs: 900,
      });

      // Populate a few realistic fields so fr-form-instance shows live XML data
      await page.locator('[id*="title-control"] input:visible').first().fill('The Pragmatic Programmer');
      await page.locator('[id*="author-control"] input:visible').first().fill('David Thomas, Andrew Hunt');
      const genreSel = page.locator('[id*="genre-control"] select:visible').first();
      if (await genreSel.count()) {
        await genreSel.selectOption({ label: 'Technology' }).catch(() => genreSel.selectOption({ index: 1 }).catch(() => {}));
      }
      await page.locator('[id*="publication-year-control"] input:visible').first().fill('2019').catch(() => {});
      await page.locator('[id*="pages-control"] input:visible').first().fill('352').catch(() => {});
      await page.locator('[id*="isbn-control"] input:visible').first().fill('978-0-13-595705-9').catch(() => {});
      await page.keyboard.press('Tab');
      await waitForAjax(page, 600);

      // Open the XForms Inspector via Shift+F12 or its toggle trigger
      const inspector = page.locator('.fr-xforms-inspector').first();
      await inspector.waitFor({ state: 'attached', timeout: 10000 });
      const content = inspector.locator('.fr-xforms-inspector-content:visible').first();
      if (!(await content.count())) {
        await page.keyboard.press('Shift+F12');
        await waitForAjax(page, 700);
        if (!(await inspector.locator('.fr-xforms-inspector-content:visible').count())) {
          const toggleBtn = inspector.locator('.fr-xforms-inspector-button button:visible, .fr-xforms-inspector-button a:visible, .fr-xforms-inspector-title:visible').first();
          if (await toggleBtn.count()) {
            await toggleBtn.click();
            await waitForAjax(page, 700);
          }
        }
      }
      await inspector.locator('.fr-xforms-inspector-content:visible').first().waitFor({ state: 'visible', timeout: 10000 });

      // Select fr-form-model and fr-form-instance
      const modelSel = inspector.locator('.fr-xforms-inspector-model select:visible').first();
      if (await modelSel.count()) {
        const mOpts = await modelSel.locator('option').evaluateAll((els) =>
          els.map((e) => ({ value: e.value, label: e.textContent.trim() })),
        );
        const frModel = mOpts.find((o) => /fr-form-model/i.test(o.label) || /fr-form-model/i.test(o.value));
        if (frModel) {
          await modelSel.selectOption(frModel.value);
          await waitForAjax(page, 500);
        }
      }
      const instSel = inspector.locator('.fr-xforms-inspector-instance select:visible').first();
      if (await instSel.count()) {
        const iOpts = await instSel.locator('option').evaluateAll((els) =>
          els.map((e) => ({ value: e.value, label: e.textContent.trim() })),
        );
        const frInst = iOpts.find((o) => /fr-form-instance/i.test(o.label) || /fr-form-instance/i.test(o.value));
        if (frInst) {
          await instSel.selectOption(frInst.value);
          await waitForAjax(page, 600);
        }
      }

      await page.evaluate(() => {
        document.activeElement?.blur?.();
        // Remove focus ring from picker trigger if focused
        document.body.click?.();
      });
      await blurAndClearHover(page);
      return captureElement(page, inspector, output, {
        padding: 0,
        scale,
        keepPng,
      });
    },
  },
];
