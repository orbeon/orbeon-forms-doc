# Orbeon Forms Documentation Screenshot Recipes

Reproducible Playwright recipes for generating and updating screenshots across `orbeon-forms-doc`.

## Prerequisites

- **Node.js 20+** (e.g. `/opt/homebrew/bin/node` or `nvm use 24`)
- **Python 3** with `Pillow` (`PIL`) and `cwebp` (for WebP encoding & dialog alpha/shadow post-processing)
- A running **[Orbeon Forms 2026.1](../../release-notes/orbeon-forms-2026.1.md) PE** instance (e.g. `http://localhost:8080/orbeon` or `http://localhost:9090/orbeon-forms-pe`)

## First-time setup

```bash
cd tools/screenshots
npm install
# Only needed if Playwright Chromium is not already cached in ~/Library/Caches/ms-playwright:
npx playwright install chromium
```

## Usage

List all available screenshot IDs and groups:

```bash
node run.mjs --list
```

Regenerate a single screenshot (or a comma-separated list / glob pattern) after a minor UI change:

```bash
node run.mjs --base-url=http://localhost:8080/orbeon --only=fb-process-editor
node run.mjs --base-url=http://localhost:8080/orbeon --only="controls-*"
```

Regenerate an entire documentation group:

```bash
node run.mjs --base-url=http://localhost:8080/orbeon --group=controls-new
node run.mjs --base-url=http://localhost:8080/orbeon --group=form-builder,admin
```

Regenerate all screenshots:

```bash
node run.mjs --base-url=http://localhost:8080/orbeon
```

Validate Markdown links, image paths, `SUMMARY.md`, and 2x `<figure width>` rules:

```bash
node lib/markdown-check.mjs
```

## Conventions enforced automatically

- **Explicit color scheme**: Every navigation appends `fr-color-scheme=light` or `fr-color-scheme=dark`.
- **2x Retina scale**: Captures default to `deviceScaleFactor: 2`. Partial screenshots narrower than `1520px` report the exact `<figure><img src="..." alt="..." width="round(px/2)"></figure>` snippet required by `AGENTS.md`.
- **Full-page sticky footers**: `capturePage(..., { fullPage: true })` resizes viewport height to `document.documentElement.scrollHeight` before capturing so sticky bottom button bars stay at the bottom.
- **Dialog screenshots**: `captureDialog(...)` sets `dialog::backdrop` to green (`#00ff00`), captures a 2px margin, keys out outer green + anti-aliased corner blends to transparency, adds a soft non-clipped drop shadow, and saves as WebP.

## Recipe organization

- `recipes/01-release-notes-2026-1.mjs` — Release notes hero and overview shots (`release-notes/images/2026.1/`)
- `recipes/02-admin-analytics-config.mjs` — Configuration UI, Admin Console, Forms/Data Analytics, MCP & AI Assistants
- `recipes/03-controls-new.mjs` — New 2026.1 form controls (`form-runner/images/`)
- `recipes/04-controls-missing.mjs` — Missing and refreshed pre-existing form controls (`form-runner/images/`)
- `recipes/05-form-builder.mjs` — Form Builder workspace, dialogs, editors, and toolbox (`form-builder/images/`)
- `recipes/06-form-runner-features.mjs` — Form Runner pages, themes, mobile, PDF, wizard, and DnD (`form-runner/images/`)
- `recipes/07-homepage-hero.mjs` — Documentation homepage Trio composite hero (`images/orbeon-forms-hero.webp`, composited via `lib/compose-hero.py`)
- `recipes/08-refresh-components.mjs` — 2026.1 theme refresh for pre-existing Form Runner component docs (`form-runner/images/`)
- `recipes/09-refresh-form-builder-core.mjs` — 2026.1 theme refresh for core Form Builder workspace, settings dialogs, and editors (`form-builder/images/`)
- `recipes/10-refresh-form-builder-advanced.mjs` — 2026.1 theme refresh for specialized Form Builder dialogs, services, actions, PDF test, density, and toolbox groups (`form-builder/images/`, `form-builder/form-settings/`)
- `recipes/11-refresh-form-runner-features.mjs` — 2026.1 theme refresh for Form Runner Summary, Forms Admin, Zip Export/Purge, Wizard, Responsive Design, Calculations, PDF Templates, Permissions, and Login (`form-runner/images/`, `form-builder/images/`)
- `recipes/12-refresh-wave4-components-config.mjs` — 2026.1 theme refresh for remaining Form Runner component settings, dynamic dropdowns, minimal repeated sections, alert dialogs, buttons bar, and XForms core controls (`form-runner/component/images/`, `form-runner/advanced/`, `xforms/images/`)
- `recipes/13-refresh-wave5a-fb-editor.mjs` — 2026.1 theme refresh for Form Builder editor, 12/24-column layouts, validation types, publishing versioning, cut/copy/paste, short labels, repeat settings, repeated grids, TOC, permissions, and formulas (`form-builder/images/`, `form-runner/images/`, `configuration/images/`)
- `recipes/14-refresh-wave5b-advanced.mjs` — 2026.1 theme refresh for MCP widgets example, HTTP Service response body, Database Services, Synchronized Repeated Content, Action Syntax (Nobel Prizes), Field-Level Encryption, Section Templates, Template Syntax, Integration error dialog, Control Metadata, Landing Page nav, Forms Admin remote/ops/reindex, Summary metadata search & Bulk Edit, and Confirmation Page (`form-builder/images/`, `form-runner/images/`)
- `recipes/15-refresh-custom-control-settings.mjs` — 2026.1 refresh for remaining custom control settings screenshots (`xbl-us-ssn-settings.webp`, `content-filter-form-builder.webp`, `xbl-dynamic-dropdown-auto-select.webp`, `xbl-dynamic-dropdown-store-label.webp`)
- `recipes/16-refresh-wave6-features.mjs` — 2026.1 theme refresh for calculation dependencies formulas, Form Runner lease banners, annotated Form Runner navbar, custom PDF field names, Revision History, simple data migration, live Java Embedding API demo, login/logout user menus, and restricted New Form app dropdown
- `recipes/17-refresh-wave6-import.mjs` — 2026.1 theme refresh for all Excel and XML Import wizard steps (`form-runner/images/fr-excel-import-*.webp`)
- `recipes/18-refresh-wave7-components.mjs` — 2026.1 refresh for Content Filter runtime view (`content-filter-form-runner.webp`) and XForms Inspector (`xbl-xforms-inspector.webp`)
