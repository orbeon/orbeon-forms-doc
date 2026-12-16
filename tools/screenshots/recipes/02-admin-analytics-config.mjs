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
];
