import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  gotoOrbeon,
  capturePage,
  captureElement,
  captureUnion,
  captureDialog,
  waitForOrbeonReady,
  waitForAjax,
} from '../lib/capture.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ORDER_CALC_FIXTURE = path.resolve(__dirname, '../fixtures/order-calc-dependencies.xhtml');
const SIMPLE_MIGRATION_FIXTURE = path.resolve(__dirname, '../fixtures/simple-data-migration-object.xhtml');

const EXPENSE_FB = '/fr/orbeon/builder/edit/9de81c414b44318ef24b08acc6554a75c8282013';
const DMV14_FB = '/fr/orbeon/builder/edit/e3f204051ab5d205f6c6a1948153289cf1c9fca2';
const BOOKSHELF_ID = '52c62a05a09601f37a121101468f9f98';

const ADMIN_HEADERS = {
  'Orbeon-Username': 'alice',
  'Orbeon-Roles': 'orbeon-admin',
};

const SECOND_USER_HEADERS = {
  'Orbeon-Username': 'bob',
  'Orbeon-Roles': 'orbeon-admin',
};

const LIMITED_AUTHOR_HEADERS = {
  'Orbeon-Username': 'jsmith',
  'Orbeon-Roles': 'limited-author',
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
    await waitForAjax(page, 450);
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

async function loadFixtureIntoFb(page, baseUrl, fixturePath, { viewport = { width: 1440, height: 1000 } } = {}) {
  const xml = fs.readFileSync(fixturePath, 'utf8');
  await gotoOrbeon(page, baseUrl, EXPENSE_FB, { scheme: 'light', viewport, extraWaitMs: 900 });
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

async function openControlSettingsByIdPart(page, idPart, tabRegex = null) {
  const cell = page.locator(`.fb-main-inner .fr-grid-td:has([id*="${idPart}"])`).first();
  await cell.scrollIntoViewIfNeeded();
  await cell.hover({ force: true });
  await page.waitForTimeout(250);
  await page.locator('.fb-control-edit-details:visible').first().click();
  await waitForAjax(page, 600);
  const dlg = page.locator('dialog[open]').last();
  await dlg.waitFor({ state: 'visible', timeout: 10000 });
  if (tabRegex) {
    const tab = dlg.locator('.nav-tabs a, .nav-tabs button, [role="tab"]').filter({ hasText: tabRegex }).first();
    await tab.click();
    await waitForAjax(page, 400);
  }
  return dlg;
}

export const shots = [
  // =========================================================================
  // Item 1: Renaming of controls and formulas (automatic-calculations-dependencies.md)
  // =========================================================================
  {
    id: 'wave6-calc-dependencies-formulas',
    group: 'refresh-wave6',
    output: 'form-runner/images/fr-calculations-dependencies-row-total.webp',
    description: 'Control Settings Formulas tab for row-total and global-total',
    async run({ page, context, baseUrl, scale, keepPng }) {
      await context.setExtraHTTPHeaders(ADMIN_HEADERS);
      await loadFixtureIntoFb(page, baseUrl, ORDER_CALC_FIXTURE, { viewport: { width: 1440, height: 1050 } });

      const dlg1 = await openControlSettingsByIdPart(page, 'row-total-control', /^Formulas$/i);
      await blurAndClearHover(page);
      const r1 = await captureDialog(page, dlg1, 'form-runner/images/fr-calculations-dependencies-row-total.webp', {
        scale,
        keepPng,
      });
      await closeAllDialogs(page);

      const dlg2 = await openControlSettingsByIdPart(page, 'global-total-control', /^Formulas$/i);
      await blurAndClearHover(page);
      await captureDialog(page, dlg2, 'form-runner/images/fr-calculations-dependencies-global-total.webp', {
        scale,
        keepPng,
      });
      await closeAllDialogs(page);
      return r1;
    },
  },

  // =========================================================================
  // Item 3: Form Runner lease (lease.md)
  // =========================================================================
  {
    id: 'wave6-lease',
    group: 'refresh-wave6',
    output: 'form-runner/images/fr-lease-own.webp',
    description: 'Form Runner lease banners: owned, owned by another user, relinquished',
    async run({ page, context, baseUrl, scale, keepPng }) {
      await context.setExtraHTTPHeaders(ADMIN_HEADERS);
      // Create and save a feedback form instance as alice
      await gotoOrbeon(page, baseUrl, '/fr/orbeon-demos/feedback/new', {
        scheme: 'light',
        viewport: { width: 1280, height: 900 },
        extraWaitMs: 600,
      });
      // Fill all required fields on feedback form so Save succeeds cleanly
      await page.locator('[id*="first-name-control"] input:visible').first().fill('Alice');
      await page.locator('[id*="last-name-control"] input:visible').first().fill('Chen');
      await page.locator('[id*="email-control"] input:visible').first().fill('achen@example.com');
      await page.locator('[id*="order-number-control"] input:visible').first().fill('ORD-1042');
      const topicSel = page.locator('[id*="topic-control"] select:visible').first();
      if (await topicSel.count()) {
        await topicSel.selectOption({ index: 1 });
        await waitForAjax(page, 250);
      } else {
        const topicRadio = page.locator('[id*="topic-control"] label:visible').first();
        if (await topicRadio.count()) await topicRadio.click();
      }
      await page.locator('[id*="comments-control"] textarea:visible').first().fill('Great product experience!');
      await waitForAjax(page, 400);

      const saveBtn = page.locator('.fr-save-final-button button:visible').first();
      await saveBtn.click();
      await waitForAjax(page, 1800);
      // Read saved document id directly from Form Runner's hidden parameter output or URL
      let docId = await page.evaluate(() => {
        const el = document.querySelector('#fr-parameters-instance-document .xforms-output-output, #fr-parameters-instance-document');
        return el ? el.textContent.trim() : null;
      });
      if (!docId) {
        const m = page.url().match(/\/edit\/([0-9a-f]+)/i);
        if (m) docId = m[1];
      }
      if (!docId) {
        throw new Error(`Could not determine saved document id for feedback lease test (url=${page.url()})`);
      }

      // Ensure we are on /edit/<docId> as alice so lease is acquired
      await gotoOrbeon(page, baseUrl, `/fr/orbeon-demos/feedback/edit/${docId}`, {
        scheme: 'light',
        viewport: { width: 1280, height: 900 },
        extraWaitMs: 800,
      });

      const leaseAlert = page.locator('.xbl-fr-lease .fr-top-alert:visible, .fr-callout:has-text("lease"):visible').first();
      await leaseAlert.waitFor({ state: 'visible', timeout: 15000 });
      await blurAndClearHover(page);
      const r1 = await captureElement(page, leaseAlert, 'form-runner/images/fr-lease-own.webp', {
        padding: 10,
        scale,
        keepPng,
      });

      // Open same doc as bob in a second browser context
      const ctx2 = await context.browser().newContext({
        viewport: { width: 1280, height: 900 },
        deviceScaleFactor: scale,
        locale: 'en-US',
        extraHTTPHeaders: SECOND_USER_HEADERS,
      });
      try {
        const page2 = await ctx2.newPage();
        await gotoOrbeon(page2, baseUrl, `/fr/orbeon-demos/feedback/edit/${docId}`, {
          scheme: 'light',
          viewport: { width: 1280, height: 900 },
          extraWaitMs: 800,
        });
        const leaseAlert2 = page2.locator('.xbl-fr-lease .fr-top-alert:visible, .fr-callout:has-text("lease"):visible').first();
        await leaseAlert2.waitFor({ state: 'visible', timeout: 15000 });
        await blurAndClearHover(page2);
        await captureElement(page2, leaseAlert2, 'form-runner/images/fr-lease-other.webp', {
          padding: 10,
          scale,
          keepPng,
        });
      } finally {
        await ctx2.close();
      }

      // Back to alice: click Relinquish lease
      const relinqBtn = page.locator('.xbl-fr-lease button:visible, button:visible').filter({ hasText: /Relinquish lease/i }).first();
      await relinqBtn.click();
      await waitForAjax(page, 900);
      await page.locator('.xbl-fr-lease .fr-top-alert:has-text("anymore"):visible, .fr-callout:has-text("anymore"):visible').first().waitFor({ state: 'visible', timeout: 10000 });
      await blurAndClearHover(page);
      await captureElement(page, leaseAlert, 'form-runner/images/fr-lease-relinquished.webp', {
        padding: 10,
        scale,
        keepPng,
      });

      return r1;
    },
  },

  // =========================================================================
  // Items 4 & 6: Form Runner navbar & Revision History (navbar.md, revision-history.md)
  // =========================================================================
  {
    id: 'wave6-navbar-and-revision-history',
    group: 'refresh-wave6',
    output: 'form-runner/images/fr-navbar.webp',
    description: 'Annotated Form Runner navbar + Revision History icon, pane, and revision view',
    async run({ page, context, baseUrl, scale, keepPng }) {
      await context.setExtraHTTPHeaders(ADMIN_HEADERS);

      // Rev 1: Create & save a PTA Remittance document as alice
      await gotoOrbeon(page, baseUrl, '/fr/orbeon-demos/pta-remittance/new', {
        scheme: 'light',
        viewport: { width: 1360, height: 920 },
        extraWaitMs: 800,
      });

      const fillInput = async (p, idPart, val) => {
        const inp = p.locator(`[id*="${idPart}"] input:visible, input[id*="${idPart}"]:visible`).first();
        if (await inp.count()) {
          await inp.fill(val);
          await inp.press('Tab');
          await waitForAjax(p, 200);
        }
      };

      await fillInput(page, 'pta-unit-name', 'Lincoln Elementary PTA');
      await fillInput(page, 'unit-number', '4210');
      await fillInput(page, 'unit-address', '1200 Oak Street, Springfield');
      await fillInput(page, 'submitter-name', 'Alice Chen');
      await fillInput(page, 'submitter-phone', '4155550101');
      await fillInput(page, 'submitter-pta-position', 'Treasurer');
      await fillInput(page, 'submitter-email', 'achen@example.com');
      await fillInput(page, 'date-submitted', '2026-10-15');
      await fillInput(page, 'check-number', '1048');
      await fillInput(page, 'members-count', '42');
      await waitForAjax(page, 400);

      const saveBtn = page.locator('.fr-save-final-button button:visible').first();
      await saveBtn.click();
      await waitForAjax(page, 1800);

      let docId = null;
      const m = page.url().match(/\/edit\/([0-9a-f]+)/i);
      if (m) {
        docId = m[1];
      } else {
        await gotoOrbeon(page, baseUrl, '/fr/orbeon-demos/pta-remittance/summary', {
          scheme: 'light',
          viewport: { width: 1360, height: 920 },
          extraWaitMs: 600,
        });
        await page.locator('.fr-summary-table-div tbody tr').first().click();
        await waitForOrbeonReady(page, { extraWaitMs: 800 });
        const m2 = page.url().match(/\/edit\/([0-9a-f]+)/i);
        if (m2) docId = m2[1];
      }
      if (!docId) {
        throw new Error(`Could not determine docId for pta-remittance (url=${page.url()})`);
      }

      // Rev 2: Edit & save as bob
      const ctx2 = await context.browser().newContext({
        viewport: { width: 1360, height: 920 },
        deviceScaleFactor: scale,
        locale: 'en-US',
        extraHTTPHeaders: SECOND_USER_HEADERS,
      });
      try {
        const page2 = await ctx2.newPage();
        await gotoOrbeon(page2, baseUrl, `/fr/orbeon-demos/pta-remittance/edit/${docId}`, {
          scheme: 'light',
          viewport: { width: 1360, height: 920 },
          extraWaitMs: 800,
        });
        await fillInput(page2, 'members-count', '56');
        await fillInput(page2, 'submitter-name', 'Bob Patel');
        const save2 = page2.locator('.fr-save-final-button button:visible').first();
        await save2.click();
        await waitForAjax(page2, 1600);
      } finally {
        await ctx2.close();
      }

      // Rev 3: Edit & save again as alice
      await gotoOrbeon(page, baseUrl, `/fr/orbeon-demos/pta-remittance/edit/${docId}`, {
        scheme: 'light',
        viewport: { width: 1360, height: 920 },
        extraWaitMs: 800,
      });
      await fillInput(page, 'members-count', '64');
      await fillInput(page, 'check-number', '1052');
      const save3 = page.locator('.fr-save-final-button button:visible').first();
      await save3.click();
      await waitForAjax(page, 1600);

      // Reload edit page cleanly
      await gotoOrbeon(page, baseUrl, `/fr/orbeon-demos/pta-remittance/edit/${docId}`, {
        scheme: 'light',
        viewport: { width: 1360, height: 920 },
        extraWaitMs: 900,
      });
      await blurAndClearHover(page);

      // --- Shot 4: Annotated Form Runner Navbar ---
      const navInfo = await page.evaluate(() => {
        const nav = document.querySelector('.navbar, header.fr-navbar, .fr-navbar');
        if (!nav) return null;
        const navRect = nav.getBoundingClientRect();
        const findRect = (sels) => {
          for (const sel of sels) {
            const el = nav.querySelector(sel);
            if (el) {
              const r = el.getBoundingClientRect();
              if (r.width > 0 && r.height > 0) return { x: r.left + r.width / 2, y: r.bottom, w: r.width, h: r.height, left: r.left, right: r.right };
            }
          }
          return null;
        };
        const items = [
          { label: 'Logo', rect: findRect(['.navbar-brand img', '.navbar-brand']) },
          { label: 'Title', rect: findRect(['.fr-navbar-title', 'h1']) },
          { label: 'Admin', rect: findRect(['#fr-admin-menu-button', '.fr-admin-nav']) },
          { label: 'Language', rect: findRect(['.fr-language-choice button', '.fr-language-choice']) },
          { label: 'Theme', rect: findRect(['.fr-color-scheme-nav button', '.fr-color-scheme-nav']) },
          { label: 'Revision History', rect: findRect(['.fr-revision-history-button button', '.fr-revision-history-button']) },
          { label: 'Status icons', rect: findRect(['.fr-status-icons']) },
          { label: 'Login', rect: findRect(['#menu-button']) },
          { label: 'Landing', rect: findRect(['.navbar-nav a[href$="/fr/"]', '.navbar-nav a[href$="/fr"]', '.fr-home-link']) },
        ].filter((it) => it.rect);

        // Inject crisp callout strip directly below navbar
        const stripId = '__wave6_navbar_callouts__';
        const old = document.getElementById(stripId);
        if (old) old.remove();

        const stripH = 128;
        const wrap = document.createElement('div');
        wrap.id = stripId;
        wrap.style.cssText = `
          position: fixed;
          left: 0;
          top: ${Math.round(navRect.bottom)}px;
          width: ${Math.round(navRect.width)}px;
          height: ${stripH}px;
          background: #ffffff;
          z-index: 99999;
          pointer-events: none;
          box-shadow: 0 2px 8px rgba(0,0,0,0.06);
        `;

        // Stagger label Y levels on the dense right side to guarantee zero overlap
        const rightItems = items.filter((it) => it.rect.x > navRect.width * 0.45);
        const leftItems = items.filter((it) => it.rect.x <= navRect.width * 0.45);
        const svgNS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('width', String(Math.round(navRect.width)));
        svg.setAttribute('height', String(stripH));
        svg.setAttribute('viewBox', `0 0 ${Math.round(navRect.width)} ${stripH}`);

        const defs = document.createElementNS(svgNS, 'defs');
        const marker = document.createElementNS(svgNS, 'marker');
        marker.setAttribute('id', 'arrow-up');
        marker.setAttribute('viewBox', '0 0 10 10');
        marker.setAttribute('refX', '8');
        marker.setAttribute('refY', '5');
        marker.setAttribute('markerWidth', '7');
        marker.setAttribute('markerHeight', '7');
        marker.setAttribute('orient', 'auto');
        const poly = document.createElementNS(svgNS, 'path');
        poly.setAttribute('d', 'M 0 1 L 10 5 L 0 9 z');
        poly.setAttribute('fill', '#e03131');
        marker.appendChild(poly);
        defs.appendChild(marker);
        svg.appendChild(defs);

        const drawCallout = (item, labelX, labelY) => {
          const tx = Math.round(item.rect.x);
          const ty = 8;
          const line = document.createElementNS(svgNS, 'line');
          line.setAttribute('x1', String(Math.round(labelX)));
          line.setAttribute('y1', String(Math.round(labelY - 18)));
          line.setAttribute('x2', String(tx));
          line.setAttribute('y2', String(ty));
          line.setAttribute('stroke', '#e03131');
          line.setAttribute('stroke-width', '2');
          line.setAttribute('marker-end', 'url(#arrow-up)');
          svg.appendChild(line);

          const text = document.createElementNS(svgNS, 'text');
          text.setAttribute('x', String(Math.round(labelX)));
          text.setAttribute('y', String(Math.round(labelY)));
          text.setAttribute('text-anchor', 'middle');
          text.setAttribute('font-family', '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif');
          text.setAttribute('font-size', '14');
          text.setAttribute('font-weight', '600');
          text.setAttribute('fill', '#1f2937');
          text.textContent = item.label;
          svg.appendChild(text);
        };

        for (const it of leftItems) {
          drawCallout(it, it.rect.x, 76);
        }

        // Distribute right-side labels evenly across two staggered rows so none collide
        const nRight = rightItems.length;
        const rightStart = Math.max(navRect.width * 0.44, rightItems[0]?.rect.x - 90 || 600);
        const rightEnd = navRect.width - 42;
        rightItems.forEach((it, idx) => {
          const t = nRight > 1 ? idx / (nRight - 1) : 0.5;
          const lx = rightStart + t * (rightEnd - rightStart);
          const ly = idx % 2 === 0 ? 74 : 112;
          drawCallout(it, lx, ly);
        });

        wrap.appendChild(svg);
        document.body.appendChild(wrap);
        return {
          navBottom: Math.round(navRect.bottom),
          navWidth: Math.round(navRect.width),
          totalHeight: Math.round(navRect.bottom + stripH),
          foundLabels: items.map((i) => i.label),
        };
      });

      if (!navInfo) throw new Error('Could not find navbar element');
      console.log('    [navbar] annotated items:', navInfo.foundLabels.join(', '));
      await page.waitForTimeout(150);

      // Capture navbar + annotation strip
      const rNavbar = await captureUnion(
        page,
        ['.navbar, header.fr-navbar, .fr-navbar', '#__wave6_navbar_callouts__'],
        'form-runner/images/fr-navbar.webp',
        { padding: 0, scale, keepPng },
      );

      // Remove navbar annotation strip
      await page.evaluate(() => document.getElementById('__wave6_navbar_callouts__')?.remove());

      // --- Shot 6a: Revision History icon with crisp red arrow ---
      await page.evaluate(() => {
        const nav = document.querySelector('.navbar, header.fr-navbar, .fr-navbar');
        const icon =
          nav?.querySelector('.fr-revision-history-button button, .fr-revision-history-button');
        if (!icon) return;
        const r = icon.getBoundingClientRect();
        const ov = document.createElement('div');
        ov.id = '__wave6_rev_arrow__';
        ov.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:99999;';
        const tx = Math.round(r.left + r.width / 2);
        const ty = Math.round(r.bottom + 4);
        const sx = tx - 38;
        const sy = ty + 72;
        ov.innerHTML = `
          <svg width="${window.innerWidth}" height="${window.innerHeight}" style="position:fixed;left:0;top:0;">
            <defs>
              <marker id="rev-head" viewBox="0 0 12 12" refX="6" refY="6" markerWidth="10" markerHeight="10" orient="auto">
                <path d="M 1 1 L 11 6 L 1 11 z" fill="#e03131"/>
              </marker>
            </defs>
            <line x1="${sx}" y1="${sy}" x2="${tx - 4}" y2="${ty + 6}" stroke="#e03131" stroke-width="5" stroke-linecap="round" marker-end="url(#rev-head)"/>
          </svg>
        `;
        document.body.appendChild(ov);
      });
      await page.waitForTimeout(150);

      await capturePage(page, 'form-runner/images/fr-revision-history-icon.webp', {
        width: 1360,
        height: 460,
        fullPage: false,
        scale,
        keepPng,
      });

      await page.evaluate(() => document.getElementById('__wave6_rev_arrow__')?.remove());

      // --- Shot 6b: Open Revision History pane & click Expand All ---
      const revBtn = page
        .locator('.navbar .fr-revision-history-button button:visible, .navbar .fr-revision-history-button:visible')
        .first();
      await revBtn.click();
      await waitForAjax(page, 1200);
      const expandAllBtn = page.locator('button:visible').filter({ hasText: /Expand All/i }).first();
      if (await expandAllBtn.count()) {
        await expandAllBtn.click();
        await waitForAjax(page, 1000);
      }
      await blurAndClearHover(page);

      await capturePage(page, 'form-runner/images/fr-revision-history-pane.webp', {
        width: 1360,
        height: 820,
        fullPage: false,
        scale,
        keepPng,
      });

      // --- Shot 6c: Click "View this revision" on revision 2 (opens in a new tab or same tab) ---
      const viewLinks = page.locator('a:visible, button:visible').filter({ hasText: /View this revision/i });
      const viewCount = await viewLinks.count();
      console.log('    [revision-history] visible "View this revision" links:', viewCount);
      if (viewCount > 0) {
        const targetLink = viewCount >= 2 ? viewLinks.nth(1) : viewLinks.first();
        const newPagePromise = context.waitForEvent('page', { timeout: 6000 }).catch(() => null);
        await targetLink.click();
        const revPage = await newPagePromise;
        if (revPage) {
          await revPage.setViewportSize({ width: 1360, height: 860 });
          await waitForOrbeonReady(revPage, { extraWaitMs: 900 });
          // Ensure light mode if query param wasn't forwarded
          if (!revPage.url().includes('fr-color-scheme=light')) {
            const u = new URL(revPage.url());
            u.searchParams.set('fr-color-scheme', 'light');
            await revPage.goto(u.toString(), { waitUntil: 'domcontentloaded', timeout: 30000 });
            await waitForOrbeonReady(revPage, { extraWaitMs: 800 });
          }
          await blurAndClearHover(revPage);
          await capturePage(revPage, 'form-runner/images/fr-revision-history-view-revision.webp', {
            width: 1360,
            height: 860,
            fullPage: false,
            scale,
            keepPng,
          });
          await revPage.close();
        } else {
          await waitForAjax(page, 1400);
          await blurAndClearHover(page);
          await capturePage(page, 'form-runner/images/fr-revision-history-view-revision.webp', {
            width: 1360,
            height: 860,
            fullPage: false,
            scale,
            keepPng,
          });
        }
      }

      return rNavbar;
    },
  },

  // =========================================================================
  // Item 5: Custom PDF field name (pdf-templates.md)
  // =========================================================================
  {
    id: 'wave6-pdf-field-name',
    group: 'refresh-wave6',
    output: 'form-builder/images/fb-control-settings-pdf-field-name-from-list.webp',
    description: 'Control Settings Advanced tab custom PDF field name from list and custom input',
    async run({ page, context, baseUrl, scale, keepPng }) {
      await context.setExtraHTTPHeaders(ADMIN_HEADERS);
      await gotoOrbeon(page, baseUrl, DMV14_FB, {
        scheme: 'light',
        viewport: { width: 1440, height: 1100 },
        extraWaitMs: 1000,
      });
      await closeAllDialogs(page);

      // Open Control Settings on the first visible control in DMV-14
      const firstCell = page.locator('.fb-main-inner .fr-grid-td:has(.xforms-control)').first();
      await firstCell.scrollIntoViewIfNeeded();
      await firstCell.hover({ force: true });
      await page.waitForTimeout(250);
      await page.locator('.fb-control-edit-details:visible').first().click();
      await waitForAjax(page, 700);

      const dlg = page.locator('dialog[open]').last();
      await dlg.waitFor({ state: 'visible', timeout: 10000 });
      // Switch to Advanced tab where Name of the PDF field lives in its own clean isolated cell
      const advTab = dlg.locator('.nav-tabs a, .nav-tabs button, [role="tab"]').filter({ hasText: /^Advanced$/i }).first();
      await advTab.click();
      await waitForAjax(page, 500);
      const pdfCell = dlg.locator('.fr-grid-td:visible, td:visible').filter({ hasText: /Name of the PDF field/i }).first();

      // Select "Custom" for "Name of the PDF field"
      const customLabel = pdfCell.locator('label:visible').filter({ hasText: /^Custom$/i }).first();
      if (await customLabel.count()) {
        await customLabel.click();
        await waitForAjax(page, 700);
      }

      // Pick a known PDF field name from the DMV-14 PDF template dropdown (excluding "custom" placeholder and "Other")
      const pdfSelect = pdfCell.locator('select:visible').first();
      await pdfSelect.waitFor({ state: 'visible', timeout: 10000 });
      const options = await pdfSelect.locator('option').evaluateAll((els) =>
        els.map((e) => ({ value: e.value, label: e.textContent.trim() })),
      );
      const knownOpt = options.find(
        (o) =>
          o.value &&
          o.value !== '__other__' &&
          !/^(custom|other|please select|untitled)/i.test(o.label) &&
          !/^(custom|other)$/i.test(o.value),
      );
      if (knownOpt) {
        await pdfSelect.selectOption(knownOpt.value);
        await waitForAjax(page, 400);
      }
      await blurAndClearHover(page);

      const r1 = await captureElement(page, pdfCell, 'form-builder/images/fb-control-settings-pdf-field-name-from-list.webp', {
        paddingTop: 6,
        paddingRight: 12,
        paddingBottom: 0,
        paddingLeft: 12,
        scale,
        keepPng,
      });

      // Now select "Other" and enter a custom unknown PDF field name to show the info alert
      const otherOpt = options.find((o) => /other/i.test(o.label) || o.value === '__other__');
      if (otherOpt) {
        await pdfSelect.selectOption(otherOpt.value);
        await waitForAjax(page, 500);
      }
      const customInput = pdfCell.locator('input[type="text"]:visible').first();
      if (await customInput.count()) {
        await customInput.fill('my-custom-field');
        await customInput.press('Tab');
        await waitForAjax(page, 500);
      }
      await blurAndClearHover(page);

      await captureElement(page, pdfCell, 'form-builder/images/fb-control-settings-pdf-field-name-from-field.webp', {
        paddingTop: 6,
        paddingRight: 12,
        paddingBottom: 0,
        paddingLeft: 12,
        scale,
        keepPng,
      });

      await closeAllDialogs(page);
      return r1;
    },
  },

  // =========================================================================
  // Item 7: Simple data migration moving control (simple-data-migration.md)
  // =========================================================================
  {
    id: 'wave6-simple-data-migration-move',
    group: 'refresh-wave6',
    output: 'form-runner/images/fr-simple-data-migration-move.webp',
    description: 'Form Builder moving Color control across section boundaries',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      await context.setExtraHTTPHeaders(ADMIN_HEADERS);
      await loadFixtureIntoFb(page, baseUrl, SIMPLE_MIGRATION_FIXTURE, { viewport: { width: 1440, height: 1000 } });

      // Hover the Color cell in Object details (without clicking the inline label editor) to show 2026.1 orange overlay
      const colorCell = page.locator('.fb-main-inner .fr-grid-td:has([id*="color-control"])').first();
      await colorCell.scrollIntoViewIfNeeded();
      await colorCell.locator('input:visible').first().click({ force: true });
      await waitForAjax(page, 300);
      await colorCell.hover({ force: true });
      await page.waitForTimeout(300);

      // Draw a crisp red curved arrow from the empty row-2 cell in Acquisition Details down to Color
      await page.evaluate(() => {
        const sec1 = document.querySelector('[id*="acquisition-details-section"]');
        const colorTd = document.querySelector('.fb-main-inner .fr-grid-td:has([id*="color-control"])');
        if (!sec1 || !colorTd) return;
        const emptyCells = sec1.querySelectorAll('.fr-grid-td');
        const emptyTd = emptyCells[emptyCells.length - 1];
        const r1 = emptyTd.getBoundingClientRect();
        const r2 = colorTd.getBoundingClientRect();
        const x1 = Math.round(r1.left + r1.width * 0.45);
        const y1 = Math.round(r1.top + r1.height * 0.5);
        const x2 = Math.round(r2.left + r2.width * 0.45);
        const y2 = Math.round(r2.top + r2.height * 0.35);
        const cx = Math.round(Math.max(x1, x2) + 75);
        const cy = Math.round((y1 + y2) / 2);

        const ov = document.createElement('div');
        ov.id = '__wave6_move_arrow__';
        ov.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:99999;';
        ov.innerHTML = `
          <svg width="${window.innerWidth}" height="${window.innerHeight}" style="position:fixed;left:0;top:0;">
            <defs>
              <marker id="move-head" viewBox="0 0 12 12" refX="7" refY="6" markerWidth="9" markerHeight="9" orient="auto">
                <path d="M 1 1 L 11 6 L 1 11 z" fill="#e03131"/>
              </marker>
            </defs>
            <path d="M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}" fill="none" stroke="#e03131" stroke-width="4" stroke-dasharray="8 5" stroke-linecap="round" marker-end="url(#move-head)"/>
          </svg>
        `;
        document.body.appendChild(ov);
      });
      await page.waitForTimeout(150);

      const res = await captureUnion(
        page,
        ['[id*="acquisition-details-section"]', '[id*="object-details-section"]'],
        output,
        { padding: 14, scale, keepPng },
      );

      await page.evaluate(() => document.getElementById('__wave6_move_arrow__')?.remove());
      return res;
    },
  },

  // =========================================================================
  // Item 8: Java Embedding API (java-api.md)
  // =========================================================================
  {
    id: 'wave6-java-embedding',
    group: 'refresh-wave6',
    output: 'form-runner/link-embed/images/embedding-bookshelf.webp',
    description: 'Live Java Embedding Demo showing embedded Bookshelf form and embedded Form Builder',
    async run({ page, context, baseUrl, scale, keepPng }) {
      const origin = new URL(baseUrl).origin;
      await context.addCookies([
        { name: 'orbeon-color-scheme', value: 'light', url: origin },
        { name: 'orbeon-embedding-api', value: 'java', url: origin },
      ]);
      await context.setExtraHTTPHeaders(ADMIN_HEADERS);

      // 8a: Embedded Bookshelf form
      await page.setViewportSize({ width: 1280, height: 960 });
      await page.goto(`${origin}/orbeon-embedding/index.jsp?app=orbeon-demos&form=bookshelf`, {
        waitUntil: 'domcontentloaded',
        timeout: 45000,
      });
      await waitForOrbeonReady(page, { extraWaitMs: 900 });
      await page.mouse.move(5, 5);
      await page.waitForTimeout(200);

      const r1 = await capturePage(page, 'form-runner/link-embed/images/embedding-bookshelf.webp', {
        width: 1280,
        height: 920,
        fullPage: false,
        scale,
        keepPng,
      });

      // 8b: Embedded Form Builder with Control Settings (Validations and Alerts) open
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(`${origin}/orbeon-embedding/index.jsp?app=orbeon&form=builder&document-id=${BOOKSHELF_ID}`, {
        waitUntil: 'domcontentloaded',
        timeout: 45000,
      });
      await waitForOrbeonReady(page, { extraWaitMs: 1200 });
      await closeAllDialogs(page);

      await openControlSettingsByIdPart(page, 'title-control', /Validations and Alerts/i);
      await blurAndClearHover(page);

      await capturePage(page, 'form-runner/link-embed/images/embedding-builder-dialog.webp', {
        width: 1280,
        height: 860,
        fullPage: false,
        scale,
        keepPng,
      });
      await closeAllDialogs(page);

      return r1;
    },
  },

  // =========================================================================
  // Item 9: Form Runner login and logout menus (login-logout.md)
  // =========================================================================
  {
    id: 'wave6-login-logout-menus',
    group: 'refresh-wave6',
    output: 'form-runner/images/fr-login-logout-menu-logged-out.webp',
    description: 'Form Runner user menu open when logged out and when logged in',
    async run({ page, context, baseUrl, scale, keepPng }) {
      // 9a: Logged out (no auth headers)
      await gotoOrbeon(page, baseUrl, '/fr/orbeon-demos/bookshelf/new', {
        scheme: 'light',
        viewport: { width: 1280, height: 700 },
        extraWaitMs: 700,
      });
      const userTrigger = page.locator('#menu-button:visible').first();
      await userTrigger.waitFor({ state: 'visible', timeout: 10000 });
      await userTrigger.click();
      await page.waitForTimeout(300);

      const openMenu = page.locator('#menu-button + .dropdown-menu:visible, .dropdown-menu.show:visible').first();
      await openMenu.waitFor({ state: 'visible', timeout: 8000 });

      const r1 = await captureUnion(
        page,
        [userTrigger, openMenu],
        'form-runner/images/fr-login-logout-menu-logged-out.webp',
        { paddingTop: 14, paddingRight: 10, paddingBottom: 14, paddingLeft: 16, scale, keepPng },
      );

      // 9b: Logged in as alice (in fresh context with auth headers)
      const ctx2 = await context.browser().newContext({
        viewport: { width: 1280, height: 700 },
        deviceScaleFactor: scale,
        locale: 'en-US',
        extraHTTPHeaders: ADMIN_HEADERS,
      });
      try {
        const page2 = await ctx2.newPage();
        await gotoOrbeon(page2, baseUrl, '/fr/orbeon-demos/bookshelf/new', {
          scheme: 'light',
          viewport: { width: 1280, height: 700 },
          extraWaitMs: 700,
        });
        const userTrigger2 = page2.locator('#menu-button:visible').first();
        await userTrigger2.waitFor({ state: 'visible', timeout: 10000 });
        await userTrigger2.click();
        await page2.waitForTimeout(300);
        const openMenu2 = page2.locator('#menu-button + .dropdown-menu:visible, .dropdown-menu.show:visible').first();
        await openMenu2.waitFor({ state: 'visible', timeout: 8000 });

        await captureUnion(
          page2,
          [userTrigger2, openMenu2],
          'form-runner/images/fr-login-logout-menu-logged-in.webp',
          { paddingTop: 14, paddingRight: 10, paddingBottom: 14, paddingLeft: 16, scale, keepPng },
        );
      } finally {
        await ctx2.close();
      }

      return r1;
    },
  },

  // =========================================================================
  // Item 10: Restricted New Form App Dropdown (editing-forms.md)
  // =========================================================================
  {
    id: 'wave6-new-form-app-dropdown',
    group: 'refresh-wave6',
    output: 'form-builder/images/fb-new-form-app-dropdown.webp',
    description: 'Form Settings dialog showing restricted Application Name dropdown',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      await context.setExtraHTTPHeaders(LIMITED_AUTHOR_HEADERS);
      await gotoOrbeon(page, baseUrl, '/fr/orbeon/builder/new', {
        scheme: 'light',
        viewport: { width: 1440, height: 960 },
        extraWaitMs: 900,
      });

      // Dismiss template picker if present or click Blank Form / Set Form Name
      let dlg = page.locator('dialog[open]').last();
      if (await dlg.count()) {
        const blankBtn = dlg.locator('button:visible, .fb-template-card:visible').filter({ hasText: /Blank Form/i }).first();
        if (await blankBtn.count()) {
          await blankBtn.click();
          await waitForAjax(page, 600);
          const createBtn = dlg.locator('button:visible').filter({ hasText: /Create|Continue|Start|Next/i }).first();
          if (await createBtn.count()) {
            await createBtn.click();
            await waitForAjax(page, 700);
          }
        }
      }

      // Open Form Settings dialog if not already showing Application Name dropdown
      dlg = page.locator('dialog[open]').last();
      const hasAppSelect = (await dlg.count()) && (await dlg.locator('select:visible').count()) > 0;
      if (!hasAppSelect) {
        await closeAllDialogs(page);
        const setFormBtn = page.locator('button:visible, a:visible').filter({ hasText: /Set Form Name|Form Settings/i }).first();
        await setFormBtn.click();
        await waitForAjax(page, 700);
        dlg = page.locator('dialog[open]').last();
        await dlg.waitFor({ state: 'visible', timeout: 10000 });
      }

      // Verify Application Name dropdown is present and focus it nicely
      const appSel = dlg.locator('select:visible').first();
      await appSel.waitFor({ state: 'visible', timeout: 8000 });
      await appSel.selectOption('hr').catch(() => {});
      await waitForAjax(page, 250);
      await blurAndClearHover(page);

      const res = await captureDialog(page, dlg, output, { scale, keepPng });
      await closeAllDialogs(page);
      return res;
    },
  },
];
