import { gotoOrbeon, capturePage, captureDialog, waitForAjax } from '../lib/capture.mjs';

export const shots = [
  {
    id: 'config-ui-overview',
    group: 'admin',
    output: 'configuration/images/configuration-ui-overview.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon/configuration/new', { scheme: 'light', extraWaitMs: 800 });
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'config-ui-add-override',
    group: 'admin',
    output: 'configuration/images/configuration-ui-add-override.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon/configuration/new', { scheme: 'light', extraWaitMs: 800 });
      const addBtn = page.getByRole('button', { name: /Add/i }).first();
      await addBtn.click();
      await waitForAjax(page, 400);
      const dialog = page.locator('dialog[open]').last();
      return captureDialog(page, dialog, output, { scale, keepPng });
    },
  },
  {
    id: 'config-ui-ai-assistant',
    group: 'admin',
    output: 'configuration/images/configuration-ui-ai-assistant.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon/configuration/new', { scheme: 'light', extraWaitMs: 800 });
      const navItem = page.getByText('AI Assistant', { exact: true }).first();
      await navItem.click();
      await waitForAjax(page, 600);
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'config-ui-mcp',
    group: 'admin',
    output: 'configuration/images/configuration-ui-mcp.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon/configuration/new', { scheme: 'light', extraWaitMs: 800 });
      const navItem = page.getByText('MCP', { exact: true }).first();
      await navItem.click();
      await waitForAjax(page, 600);
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'admin-console-overview',
    group: 'admin',
    output: 'form-runner/images/admin-console-overview.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/console', { scheme: 'light', extraWaitMs: 700 });
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'admin-console-jvm',
    group: 'admin',
    output: 'form-runner/images/admin-console-jvm.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/console', { scheme: 'light', extraWaitMs: 700 });
      const jvmTab = page.locator('[role="tab"], .nav-tabs a, .nav-tabs button').filter({ hasText: /JVM|Runtime/i }).first();
      await jvmTab.click();
      await waitForAjax(page, 500);
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'forms-analytics-overview',
    group: 'admin',
    output: 'form-runner/images/forms-analytics-overview.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/analytics', { scheme: 'light', extraWaitMs: 800 });
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'form-data-analytics-survey',
    group: 'admin',
    output: 'form-runner/images/form-data-analytics-survey.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      await gotoOrbeon(page, baseUrl, '/fr/orbeon-demos/survey/analytics', { scheme: 'light', extraWaitMs: 1000 });
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
  {
    id: 'config-ui-permissions-editor',
    group: 'admin',
    output: 'configuration/images/configuration-ui-permissions-editor.webp',
    async run({ page, context, baseUrl, output, scale, keepPng }) {
      if (context) {
        await context.setExtraHTTPHeaders({
          'Orbeon-Username': 'alice',
          'Orbeon-Roles': 'orbeon-admin,orbeon-user',
        });
      }
      await gotoOrbeon(page, baseUrl, '/fr/orbeon/configuration/new', { scheme: 'light', extraWaitMs: 1000 });
      await page.addStyleTag({ content: '.fr-xforms-inspector, .xbl-fr-xforms-inspector { display: none !important; }' });
      const navItem = page.getByText('Authentication & Security', { exact: true }).first();
      await navItem.click();
      await waitForAjax(page, 700);
      // Enable Override on Form Runner Permissions and Enable permissions so the visual matrix is clearly shown
      const permCard = page.locator('.xbl-fr-permissions-editor').first();
      await permCard.waitFor({ state: 'visible', timeout: 10000 });
      const overrideCb = page.locator('label:has-text("Override") input[type="checkbox"]:visible').first();
      if (await overrideCb.count() && !(await overrideCb.isChecked())) {
        await overrideCb.check();
        await waitForAjax(page, 500);
      }
      const enableCb = permCard.locator('input[type="checkbox"]').first();
      if (await enableCb.count() && !(await enableCb.isChecked())) {
        await enableCb.check();
        await waitForAjax(page, 500);
      }
      // Configure a realistic permissions example: Anyone -> Create, Owner -> Read/Update, admin -> All
      const anyoneCreate = permCard.locator('tr:has-text("Anyone") input[type="checkbox"]').nth(0);
      if (await anyoneCreate.count() && !(await anyoneCreate.isChecked())) {
        await anyoneCreate.check();
        await waitForAjax(page, 300);
      }
      const ownerRow = permCard.locator('tr:has-text("Owner")');
      const ownerUpdate = ownerRow.locator('input[type="checkbox"]').nth(1);
      if (await ownerUpdate.count() && !(await ownerUpdate.isChecked())) {
        await ownerUpdate.check();
        await waitForAjax(page, 300);
      }
      const addRoleBtn = permCard.locator('button:has(.fa-plus), a:has(.fa-plus), button[title*="Add"], .fr-grid-add button').first();
      if (await addRoleBtn.count()) {
        await addRoleBtn.click();
        await waitForAjax(page, 500);
        const roleInput = permCard.locator('input[type="text"]:visible').last();
        if (await roleInput.count()) {
          await roleInput.fill('admin');
          await roleInput.blur();
          await waitForAjax(page, 300);
          const roleRow = roleInput.locator('xpath=ancestor::tr[1]');
          const cbs = roleRow.locator('input[type="checkbox"]');
          const n = await cbs.count();
          for (let i = 0; i < n; i++) {
            const cb = cbs.nth(i);
            if (!(await cb.isDisabled()) && !(await cb.isChecked())) {
              await cb.check();
              await waitForAjax(page, 200);
            }
          }
        }
      }
      await page.evaluate(() => document.activeElement?.blur?.());
      await page.mouse.move(5, 5);
      await page.waitForTimeout(200);
      return capturePage(page, output, { width: 1440, height: 900, scale, keepPng });
    },
  },
];
