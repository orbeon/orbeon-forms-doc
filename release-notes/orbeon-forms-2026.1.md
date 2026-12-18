# Orbeon Forms 2026.1

__WORK IN PROGRESS! Orbeon Forms 2026.1 will be released later in December 2026.__

Orbeon Forms 2026.1 is a landmark release spanning the entire lifecycle of a form: a modernized look and theme system, a faster and more visual Form Builder, first-class AI integration through MCP and built-in AI Assistants, the largest expansion of built-in form controls in years, built-in administration, analytics, and configuration consoles, and stronger security on a modernized platform.

![Orbeon Forms 2026.1 theme](images/2026.1/theme-2026-light.webp)

## At a glance

- **[A fresh, modern look and theme system](#a-fresh-modern-look-and-theme-system)**: A new default 2026 theme, named themes and CSS variable-driven theming, a visual Theme Editor with live preview, a navbar light/dark mode selector, Form Builder dark mode, and a redesigned Landing page with unified published and in-progress forms.
- **[A supercharged Form Builder](#a-supercharged-form-builder)**: Quick-insert command palette, responsive device preview, top mini-toolbar, drag-and-drop for grids, sections, and rows, cell alignment and horizontal labels, in-place form title editing, formula syntax highlighting and clickable badges, Controls Overview report, Check Form validation, oversave protection, publish status tracking, autosave, outline view, single-section focus, and visual editors for actions, processes, buttons, and PDF headers/footers.
- **[AI-ready authoring and form filling: MCP and AI Assistants](#ai-ready-authoring-and-form-filling-mcp-and-ai-assistants)**: Built-in Form Builder and Form Runner MCP servers and WebMCP support, plus in-page AI Assistant chat drawers for authoring and filling forms.
- **[A major expansion of form controls](#a-major-expansion-of-form-controls)**: Over twenty-five new and upgraded controls — including Markdown, Masked Input, Quantity, Searchable Combobox, Dropdown with "Other", Partial / Approximate Date, Choice Cards, Segmented Buttons, Toggle Switch, Star Rating, Scale, Date Range, Tags, Numeric Stepper, QR/Barcode outputs, Typed Signature, Agreement Checkbox, Audio Attachment, a rebuilt Image Annotation control, and unified selection controls with grouped and dynamic choice sources.
- **[A richer Form Runner experience](#a-richer-form-runner-experience)**: Previous/next navigation through Summary search results from the Detail page, drag-and-drop row reordering in repeated grids, configurable Summary column order, immediate clearing of hidden control values, optional form thumbnails on Summary and Detail pages, dynamic Summary page rendering with image thumbnails, wizard enhancements, and refreshed multilingual demo forms.
- **[Administration, analytics, and configuration](#administration-analytics-and-configuration)**: New Admin Console for JVM memory, caches, and live documents; Forms Analytics and per-form Form Data Analytics consoles; a web Configuration page with built-in Theme, Permissions, Buttons, Process, and PDF Header/Footer editors; and orthogonal per-page admin role access control.
- **[Documents, exports, email, S3, and processes](#documents-exports-email-s3-and-processes)**: Native CSS variables and a visual header/footer editor for PDF generation, broad PDF/A conformance improvements, faster Excel exports with detailed import errors, `send-s3()` and DB-to-S3 migration, and stronger process diagnostics.
- **[Security, APIs, offline, accessibility, and platform modernization](#security-apis-offline-accessibility-and-platform-modernization)**: Orthogonal per-page admin access control, encrypted configuration secrets and `fr:secret()`, FIPS 140-3 compliance with attachment re-encryption, restricted XPath functions by default in user forms, upload and email hardening, localized Search API and batched Form Metadata API, CSV XPath functions, new client-side DOM lifecycle events, Redisson 4 / Apache Fory replication, and major runtime and memory improvements.

---

## Major new features

### A fresh, modern look and theme system

#### New 2026 theme and refreshed UI

Orbeon Forms 2026.1 introduces a new default `2026` theme with a cleaner, more contemporary visual design across Form Runner and Form Builder ([#7639](https://github.com/orbeon/orbeon-forms/issues/7639)):

- **Soft-tinted inline control alerts and refreshed Error Summary**: Validation messages stand out clearly with subtle callout styling, icons, and improved accessibility.
- **Refined table of contents**: Both wizard and non-wizard tables of contents share a consistent visual hierarchy, including clearer subsection nesting and automatic hiding of blank-title sections.
- **Crisper help popovers and responsive layouts**: Help popovers feature refined borders and elevation, button bars adapt more cleanly on narrow viewports ([#7896](https://github.com/orbeon/orbeon-forms/issues/7896)), dialogs and selection trays share consistent styling (including an outline button appearance and a refreshed Not Found page, [#2270](https://github.com/orbeon/orbeon-forms/issues/2270)), and the legacy output theme has been removed ([#8112](https://github.com/orbeon/orbeon-forms/issues/8112)).

![Refreshed inline control alerts in the 2026.1 theme](images/2026.1/alerts-error-summary.webp)

![Orbeon Forms 2026.1 dark mode](images/2026.1/theme-2026-dark.webp)

#### Theme architecture, named themes, and Theme Editor

Building on the CSS variable foundation introduced in 2025.1, Orbeon Forms 2026.1 introduces a full theme system ([#7636](https://github.com/orbeon/orbeon-forms/issues/7636), [#7637](https://github.com/orbeon/orbeon-forms/issues/7637), [#7641](https://github.com/orbeon/orbeon-forms/issues/7641)):

- **Built-in and custom named themes**: Choose between the built-in `2026` and `2025` themes or define your own named themes that inherit from a base theme and override `default`, `dark`, and `print` CSS variable values via properties — assignable globally, per app/form, or per property profile ([themes doc](../form-runner/styling/themes.md)).
- **Expanded design tokens**: Main and detailed CSS variables cover colors, typography, borders, radii, padding, and spacing so custom themes can be built cleanly without fragile CSS overrides ([#7643](https://github.com/orbeon/orbeon-forms/issues/7643), [#7642](https://github.com/orbeon/orbeon-forms/issues/7642)) ([CSS variables doc](../form-runner/styling/css-variables.md)).
- **Visual Theme Editor**: Create, duplicate, rename, delete, and customize themes directly from the [Configuration page](../configuration/configuration-ui.md) (`/fr/orbeon/configuration` under **Appearance & Theme**) with an instant live preview in light and dark modes, palette pickers with variable inheritance ("Follows Accent"), one-click reset to inherited values, and PDF/CSS value validation warnings ([#7640](https://github.com/orbeon/orbeon-forms/issues/7640)) ([theme editor doc](../form-runner/styling/theme-editor.md)).

#### Dark mode everywhere and color scheme selector

- **Navigation bar color scheme selector**: End users can switch between light, dark, and system color schemes directly from the navigation bar ([#7996](https://github.com/orbeon/orbeon-forms/issues/7996)) ([doc](../form-runner/feature/dark-mode.md)).
- **Refined dark mode across Form Runner**: Improved contrast and styling across the Landing page, dialogs, datepicker, CodeMirror editors, and Formatted Text Area link dialogs ([#7407](https://github.com/orbeon/orbeon-forms/issues/7407), [#7536](https://github.com/orbeon/orbeon-forms/issues/7536), [#7653](https://github.com/orbeon/orbeon-forms/issues/7653), [#8128](https://github.com/orbeon/orbeon-forms/issues/8128)).
- **Dark mode in Form Builder**: Full dark mode support while authoring forms, including canvas controls, dialogs, and buttons ([#8006](https://github.com/orbeon/orbeon-forms/issues/8006)).

![Form Builder in dark mode](images/2026.1/form-builder-dark.webp)

#### Redesigned Landing page

The Form Runner Landing page has been refreshed to serve as a modern hub for both form users and administrators ([#8109](https://github.com/orbeon/orbeon-forms/issues/8109), [#7995](https://github.com/orbeon/orbeon-forms/issues/7995)) ([doc](../form-runner/feature/landing-page.md)):

- **Modernized cards and icons**: Cleaner subgrid-aligned card layout, updated icons, aligned columns with sticky primary columns on form data cards ([#7316](https://github.com/orbeon/orbeon-forms/issues/7316)), lazy-loaded Demos tab, and thumbnails (including a default thumbnail for Form Builder, [#7956](https://github.com/orbeon/orbeon-forms/issues/7956)).
- **Unified Published & In-Progress forms cards**: Landing page forms cards can combine published and Form Builder in-progress forms with quick hover and footer actions and a `+ New Form` toolbar call to action ([#2777](https://github.com/orbeon/orbeon-forms/issues/2777)).
- **Configurable Quick Links & Admin navbar menu**: Compact Quick Links cards and an Admin card/navbar menu (shown across pages when the user has admin rights) group administrative shortcuts (Forms Admin, Admin Console, Forms Analytics, Configuration), with searchable app and form dropdowns in Landing card configuration.
- **Sorting, in-place refresh, and direct `/new` links**: Sort form data cards directly ([#7978](https://github.com/orbeon/orbeon-forms/issues/7978)), refresh cards in place without reloading the page, and configure quick links straight to `/new` pages ([#7823](https://github.com/orbeon/orbeon-forms/issues/7823)).

![Redesigned Landing page](images/2026.1/landing-page.webp)

---

### A supercharged Form Builder

Orbeon Forms 2026.1 brings one of the largest usability upgrades to Form Builder yet, making it faster to build, navigate, inspect, and maintain complex forms.

#### Workspace, layout, and navigation

- **Quick-insert command palette & empty-cell `+` picker**: Press `⌘K`/`⌃K` or `⌘J`/`⌃J` to quickly search and insert any control type or jump directly to an existing control in the form, or click the `+` button inside an empty grid cell to insert a control right on the canvas ([#8126](https://github.com/orbeon/orbeon-forms/issues/8126)) ([doc](../form-builder/quick-control-search.md)).
- **Responsive and device preview in Test dialog**: Preview forms across configurable desktop, tablet, and mobile device presets (customizable via `oxf.fr.preview.devices`) with configured Form Runner buttons directly inside the Form Builder Test dialog ([#2362](https://github.com/orbeon/orbeon-forms/issues/2362)) ([doc](../form-builder/web-test.md)).
- **Top mini-toolbar for common settings**: Frequently used control and container settings are accessible directly from a compact toolbar at the top of Form Builder without opening a modal dialog ([#6484](https://github.com/orbeon/orbeon-forms/issues/6484)) ([doc](../form-builder/form-editor.md)).
- **Drag-and-drop for grids, sections, and grid rows**: Reorder grids, sections, and individual grid rows directly by dragging and dropping with refreshed drag handles, unified left row/cell icon bars positioned outside cells to match runtime widths, and visual source/target drop indicators ([#4088](https://github.com/orbeon/orbeon-forms/issues/4088), [#8038](https://github.com/orbeon/orbeon-forms/issues/8038)), plus smooth expand/collapse animations for sections ([#8095](https://github.com/orbeon/orbeon-forms/issues/8095)).
- **Cell alignment & horizontal control labels**: Align cell content vertically (top/middle/bottom) and horizontally ([#6706](https://github.com/orbeon/orbeon-forms/issues/6706)), and configure horizontal control labels aligned beside fields ([#2865](https://github.com/orbeon/orbeon-forms/issues/2865)) ([doc](../form-builder/container-settings.md)).
- **In-place form title editing**: Edit the form title directly on the Form Builder canvas without opening Form Settings ([#8235](https://github.com/orbeon/orbeon-forms/issues/8235)).
- **Outline view & single-section focus mode**: A Google Docs–style outline panel on the right displays sections and grids for rapid navigation in large forms ([#7857](https://github.com/orbeon/orbeon-forms/issues/7857)), alongside right tool-rail toggles for the toolbar, cell badges, and single-section focus mode ([#8048](https://github.com/orbeon/orbeon-forms/issues/8048)).
- **Reorganized Controls Toolbox & control switching**: A cleaner 10-group organization for the expanded control library ([#8035](https://github.com/orbeon/orbeon-forms/issues/8035)) ([doc](../form-builder/toolbox.md)), moving Actions and Services lists into dedicated dialogs ([#8229](https://github.com/orbeon/orbeon-forms/issues/8229)), and switching a control to a compatible control type in place via a searchable dropdown in Control Settings ([#2412](https://github.com/orbeon/orbeon-forms/issues/2412)) ([doc](../form-builder/control-settings.md)).

![Form Builder workspace with top mini-toolbar, formula badges, and Outline view](images/2026.1/form-builder-workspace.webp)

#### Formulas, inspection, validation, and form quality

- **Formula syntax highlighting and formatting**: XPath formulas in Form Builder are syntax-highlighted and formatted with completion popups, with always-visible formula editors in the Control Settings Formulas tab ([#4840](https://github.com/orbeon/orbeon-forms/issues/4840), [#8208](https://github.com/orbeon/orbeon-forms/issues/8208)) ([doc](../form-builder/formulas.md)).
- **Clickable formula icon badges on controls**: Visual badges directly on form controls show at a glance when visibility, read-only, calculated, or validation formulas are configured — and clicking a badge opens Control Settings directly to the relevant tab and field ([#3109](https://github.com/orbeon/orbeon-forms/issues/3109)).
- **Clear Value When Hidden**: Configure individual controls, grids, sections, or entire forms in Form Builder to immediately clear values when they become hidden (non-relevant) ([#2760](https://github.com/orbeon/orbeon-forms/issues/2760)) ([Form Runner doc](../configuration/properties/form-runner-detail-page.md#clearing-values-of-hidden-controls), [XForms doc](../xforms/binds.md#handling-of-non-relevant-values)).
- **Non-persisted (transient) control values**: Exclude helper or intermediate calculated controls from saved XML data ([#1671](https://github.com/orbeon/orbeon-forms/issues/1671)) ([doc](../form-builder/control-settings.md)).
- **Controls Overview report**: Generate a structured overview of all fields in a form — names, labels, types, and hierarchy — useful for documentation, reviews, and PDF/Excel field mapping ([#4573](https://github.com/orbeon/orbeon-forms/issues/4573)) ([doc](../form-builder/controls-overview.md)).
- **Autosave, document status icons, and oversave protection**: Form Builder supports autosave ([#1169](https://github.com/orbeon/orbeon-forms/issues/1169)), displays document status icons in the toolbar ([#7860](https://github.com/orbeon/orbeon-forms/issues/7860)), and protects against redundant "oversaves" by comparing canonical form hashes so unchanged forms do not create unnecessary revisions ([#8205](https://github.com/orbeon/orbeon-forms/issues/8205), [#1715](https://github.com/orbeon/orbeon-forms/issues/1715)).
- **Improved XML Schema dialog**: A redesigned dialog makes it easier to inspect attached XML Schemas and detect orphaned types when a schema is replaced or removed ([#8007](https://github.com/orbeon/orbeon-forms/issues/8007), [#694](https://github.com/orbeon/orbeon-forms/issues/694), [#2733](https://github.com/orbeon/orbeon-forms/issues/2733)) ([doc](../form-builder/xml-schema-support.md)).

![Improved XML Schema dialog](../form-builder/images/xml-schema-dialog.webp)

- **Form definition validation ("Check Form") and publish status tracking**:
  - Built-in structural and semantic form definition validation runs in Edit Source, via the [Check Form dialog](../form-builder/check-form.md), and at publish time — catching invalid IDs, binds, LHHA references, alert bounds, and static itemset resource errors before publishing ([#816](https://github.com/orbeon/orbeon-forms/issues/816), [#5746](https://github.com/orbeon/orbeon-forms/issues/5746)).
  - Form Builder Summary and the [Publish dialog](../form-builder/publishing.md) track canonical content hashes and section library provenance to distinguish **Modified**, **Diverged**, **Identical**, and **Updated section library** states, with clickable published version pills on Form Builder Summary ([#1795](https://github.com/orbeon/orbeon-forms/issues/1795)) ([doc](../form-builder/summary-page.md)).
- **Authoring quality-of-life improvements**:
  - **Edit Choices grouping & dynamic choice sources**: Organize choices into one-level collapsible groups ([#8132](https://github.com/orbeon/orbeon-forms/issues/8132)), configure static, dataset, repeated grid/section, or XPath choice sources directly in the [Choices Editor](../form-builder/itemset-editor.md) ([#8156](https://github.com/orbeon/orbeon-forms/issues/8156)), copy and paste choices to and from Excel ([#7784](https://github.com/orbeon/orbeon-forms/issues/7784)), and open Edit Choices via keyboard shortcut ([#7946](https://github.com/orbeon/orbeon-forms/issues/7946)).
  - **Visual PDF header/footer editor**: Design automatic PDF headers and footers visually in Form Builder and on the Configuration page instead of writing CSS `@page` rules by hand ([#5660](https://github.com/orbeon/orbeon-forms/issues/5660)) ([doc](../form-runner/feature/pdf-automatic-header-footer.md#visual-pdf-header-and-footer-editor)).
  - Improved UI for creating and editing [section libraries](../form-builder/section-templates.md) ([#6684](https://github.com/orbeon/orbeon-forms/issues/6684)), refreshed New Form template cards ([#6518](https://github.com/orbeon/orbeon-forms/issues/6518)), and faster lazy-mounted Control Settings and Form Settings dialog tabs.
  - Section template names shown on hover ([#7777](https://github.com/orbeon/orbeon-forms/issues/7777)), shorter and filtered PDF field names in Control Settings ([#7894](https://github.com/orbeon/orbeon-forms/issues/7894), [#7888](https://github.com/orbeon/orbeon-forms/issues/7888)), configurable required form title/description ([#7916](https://github.com/orbeon/orbeon-forms/issues/7916)), customizable New Form wizard steps ([#7735](https://github.com/orbeon/orbeon-forms/issues/7735)), improved CodeMirror search UX, and `Esc` to close Form Settings and Form Preview dialogs ([#7627](https://github.com/orbeon/orbeon-forms/issues/7627), [#7709](https://github.com/orbeon/orbeon-forms/issues/7709)).

![Controls Overview report](../form-builder/images/fb-controls-overview.webp)

#### Visual actions, processes, buttons, and services

- **Visual Action Editor**: Author rich Action Syntax logic through a graphical interface with Visual/Code tabs, searchable categorized step pickers, drag-and-drop steps, multiple triggers/controls/events/modes, and secret pickers instead of hand-editing XML ([#1298](https://github.com/orbeon/orbeon-forms/issues/1298)) ([doc](../form-builder/actions.md)).
- **Form Builder Process Editor & Buttons Editor**: Configure form-specific Form Runner processes and Detail page buttons visually in Form Builder (and in the Configuration page) with categorized searchable pickers and secret support for `send()` headers ([#7871](https://github.com/orbeon/orbeon-forms/issues/7871), [#2238](https://github.com/orbeon/orbeon-forms/issues/2238), [#2745](https://github.com/orbeon/orbeon-forms/issues/2745)) ([Process Editor doc](../form-builder/process-editor.md), [Buttons Editor doc](../form-builder/buttons-editor.md)).

![Form Builder Process Editor](../form-builder/images/fb-process-editor.webp)

![Form Builder Visual Action Editor](../form-builder/images/fb-action-editor.webp)

- **HTTP Service Editor enhancements**: Configure custom HTTP headers directly in the UI ([#6199](https://github.com/orbeon/orbeon-forms/issues/6199)), select encrypted secrets with the built-in Secret picker ([#2745](https://github.com/orbeon/orbeon-forms/issues/2745)), test services with `echo:` URLs ([#5628](https://github.com/orbeon/orbeon-forms/issues/5628)), and view formatted JSON responses in a dedicated JSON Response Body tab ([#8075](https://github.com/orbeon/orbeon-forms/issues/8075)) ([doc](../form-builder/http-services.md)).

![HTTP Service Editor](../form-builder/images/fb-http-service-editor.webp)

- **More capable actions**:
  - Run actions without calling an HTTP or database service ([#5419](https://github.com/orbeon/orbeon-forms/issues/5419)) ([doc](../form-builder/actions.md)).
  - Reuse a single service definition across multiple actions ([#5024](https://github.com/orbeon/orbeon-forms/issues/5024)).
  - Add, remove, or set iterations of a repeated grid or section from actions ([#1658](https://github.com/orbeon/orbeon-forms/issues/1658)).
  - `control-setvalue` action supports targeting controls inside named section templates ([#8108](https://github.com/orbeon/orbeon-forms/issues/8108), [#7509](https://github.com/orbeon/orbeon-forms/issues/7509)).
  - Support `upload-done` event and sending Base64 attachment content and metadata to services in Action Syntax ([#8105](https://github.com/orbeon/orbeon-forms/issues/8105)) ([doc](../form-builder/actions-syntax.md)).
  - Value dependencies across section templates ([#7427](https://github.com/orbeon/orbeon-forms/issues/7427)).

---

### AI-ready authoring and form filling: MCP and AI Assistants

Orbeon Forms 2026.1 brings first-class AI integration across both form authoring and form filling, through **Model Context Protocol (MCP)** servers, browser **WebMCP**, and built-in in-page **AI Assistant** chat drawers.

#### Form Builder MCP Server and WebMCP

Connect external AI agents (such as Claude Code, Codex CLI, GitHub Copilot CLI, or Antigravity) or browser-based tools directly to Form Builder ([#7701](https://github.com/orbeon/orbeon-forms/issues/7701), [#7898](https://github.com/orbeon/orbeon-forms/issues/7898), [#7748](https://github.com/orbeon/orbeon-forms/issues/7748)) ([doc](../form-builder/mcp.md)):

- **Full form lifecycle**: Create new forms, open existing forms, search in-progress forms ([#8043](https://github.com/orbeon/orbeon-forms/issues/8043)), save, close, and publish forms with version control ([#7899](https://github.com/orbeon/orbeon-forms/issues/7899)).
- **Structure, controls, and settings**: Insert and move sections (including nested sections, [#8086](https://github.com/orbeon/orbeon-forms/issues/8086)), grids, and controls; inspect and update control settings (including Clear Value When Hidden, [#2760](https://github.com/orbeon/orbeon-forms/issues/2760)) ([#7900](https://github.com/orbeon/orbeon-forms/issues/7900), [#7984](https://github.com/orbeon/orbeon-forms/issues/7984)), container settings ([#7909](https://github.com/orbeon/orbeon-forms/issues/7909)), choices, validations, and multi-language labels ([#8066](https://github.com/orbeon/orbeon-forms/issues/8066)).
- **PDF templates, thumbnails, and attachments**: Attach PDF templates and map PDF fields to form controls ([#7897](https://github.com/orbeon/orbeon-forms/issues/7897)), attach or remove form thumbnails ([#8127](https://github.com/orbeon/orbeon-forms/issues/8127), [#8104](https://github.com/orbeon/orbeon-forms/issues/8104)), and attach files to controls.
- **Permissions-aware**: Respects `form-builder-permissions.xml` so AI clients only access and modify forms the authenticated user is authorized to manage ([#7847](https://github.com/orbeon/orbeon-forms/issues/7847)).

#### Form Runner MCP Server (`/fr/mcp/runner`) and WebMCP

A standalone **Form Runner MCP server** endpoint lets AI agents and automated workflows interact with deployed forms with the same rules and constraints as human end users ([#8046](https://github.com/orbeon/orbeon-forms/issues/8046)) ([doc](../form-runner/mcp.md)):

- **Published form discovery and data management**: List available published forms, search and delete form data, and batch-import records.
- **Interactive form sessions**: Open new or existing form data sessions, read and update control values, insert/remove/reorder repeat iterations, upload and download attachments, validate data, save, and render output formats such as PDF.
- **Strict end-user parity**: Enforces live form visibility, read-only rules, itemsets, repeat constraints, and enabled buttons so AI agents cannot bypass form logic or permissions.

#### Built-in in-page AI Assistant drawers

- **Form Builder AI Assistant**: A dockable chat drawer right inside Form Builder lets form authors describe changes in natural language and watch the open form update live via WebMCP ([#8143](https://github.com/orbeon/orbeon-forms/issues/8143)) ([doc](../form-builder/ai-assistant.md)).
- **Form Runner AI Assistant**: An optional in-page assistant drawer in Form Runner helps end users inspect, navigate, and fill out live forms via WebMCP ([#8146](https://github.com/orbeon/orbeon-forms/issues/8146)) ([doc](../form-runner/feature/ai-assistant.md)).
- **Hardened server-side AI proxy**: Both assistants run through a shared, rate-limited server-side AI proxy with encrypted provider credentials managed from the [Configuration page](../configuration/configuration-ui.md) ([#8143](https://github.com/orbeon/orbeon-forms/issues/8143), [#8146](https://github.com/orbeon/orbeon-forms/issues/8146), [#2745](https://github.com/orbeon/orbeon-forms/issues/2745)).

![AI Assistant configuration in the Configuration page](../configuration/images/configuration-ui-ai-assistant.webp)

---

### A major expansion of form controls

Orbeon Forms 2026.1 adds over twenty-five new and significantly upgraded form controls, giving form authors modern input patterns out of the box without custom XBL or JavaScript.

#### Text, structured, and formatted input

- **[Markdown Text Area (`fr:markdown`)](../form-runner/component/markdown.md)**: Write/Preview tabs (with an option to default to Preview), auto-growing editor, smart URL pasting, automatic list continuation on Enter, and undo support ([#8123](https://github.com/orbeon/orbeon-forms/issues/8123)).
- **[Masked Input (`fr:masked-input`)](../form-runner/component/masked-input.md)**: Enforce structured input patterns (account numbers, license plates, custom codes) as the user types ([#8057](https://github.com/orbeon/orbeon-forms/issues/8057)).
- **[Segmented Code Input (`fr:code-input`)](../form-runner/component/code-input.md)**: Individual character boxes with optional mask support, ideal for verification codes, PINs, and OTPs ([#8094](https://github.com/orbeon/orbeon-forms/issues/8094)).
- **[Tags Input (`fr:tags-input`)](../form-runner/component/tags-input.md)**: Enter and manage multiple short tags or keywords as removable chips ([#8090](https://github.com/orbeon/orbeon-forms/issues/8090)).
- **[Web Address (URL)](../form-runner/component/url.md) & [Hyperlink](../form-runner/component/hyperlink.md)**: Validated URL input and clickable hyperlink output controls ([#2037](https://github.com/orbeon/orbeon-forms/issues/2037)).
- **[Content Filter / Checker](../form-runner/component/content-filter.md)**: Detect or filter unwanted content in text fields and text areas ([#7786](https://github.com/orbeon/orbeon-forms/issues/7786)).
- **[Clipboard Copy](../form-runner/component/clipboard-copy.md)**: One-click copy-to-clipboard appearance on inputs, text areas, and calculated values.

![Markdown Text Area, Masked Input, Web Address (URL), Tags, and Segmented Code Input controls](images/2026.1/controls-text-new.webp)

#### Numeric, quantity, and international inputs

- **[Quantity (`fr:quantity`)](../form-runner/component/quantity.md)**: Numeric input paired with a selectable unit of measure and optional live unit conversion ([#6536](https://github.com/orbeon/orbeon-forms/issues/6536)).
- **[Numeric Stepper (`fr:number-stepper`)](../form-runner/component/number-stepper.md)**: Increment and decrement numeric values with `−`/`+` buttons ([#8089](https://github.com/orbeon/orbeon-forms/issues/8089)).
- **[Percentage (`fr:percentage`)](../form-runner/component/percentage.md)**: Dedicated percentage input with formatting and validation ([#8032](https://github.com/orbeon/orbeon-forms/issues/8032)).
- **[Range Slider (`fr:range`)](../form-runner/component/range.md)**: Visual numeric range slider ([#2658](https://github.com/orbeon/orbeon-forms/issues/2658)).

![Numeric Stepper, Percentage, Quantity, and Range Slider controls](images/2026.1/controls-number.webp)

- **[International Phone Number (`fr:phone`)](../form-runner/component/phone.md)**: Generic international phone number control with country codes and validation ([#3248](https://github.com/orbeon/orbeon-forms/issues/3248)).
- **[Country (`fr:country`)](../form-runner/component/country.md)**: Built-in localized country selector ([#2746](https://github.com/orbeon/orbeon-forms/issues/2746)).
- **[IBAN (`fr:iban`)](../form-runner/component/iban.md)**: International Bank Account Number input with check-digit validation ([#7455](https://github.com/orbeon/orbeon-forms/issues/7455)).

![International Phone Number, Country, and IBAN controls](images/2026.1/controls-international.webp)

#### Selection, choice, boolean, color, and rating

- **[Choice Cards](../form-runner/component/choice-cards.md) & [Segmented Buttons](../form-runner/component/segmented-buttons.md)**: Rich visual single- and multi-select controls (vertical or horizontal) for clearer, more engaging choices ([#8087](https://github.com/orbeon/orbeon-forms/issues/8087)).
- **Horizontal Radio Buttons & Checkboxes**: Built-in layout option for horizontal radio and checkbox groups ([#333](https://github.com/orbeon/orbeon-forms/issues/333)).
- **[Checkboxes with "Other" (`fr:open-select`)](../form-runner/component/open-select1.md#checkboxes-with-other-fr-open-select)**: Multiple-choice checkboxes paired with custom "Other" entries ([#3731](https://github.com/orbeon/orbeon-forms/issues/3731)).

![Horizontal Radio Buttons, Segmented Buttons, and Single Choice Cards](images/2026.1/controls-single-selection.webp)

![Horizontal Checkboxes, Multiple Choice Cards, and Checkboxes with Other](images/2026.1/controls-multiple-selection.webp)

- **[Searchable Combobox & Compact Multiselect](../form-runner/component/static-dynamic-dropdown.md)**: Searchable dropdown with free-text entry alongside existing-value suggestions ([#8125](https://github.com/orbeon/orbeon-forms/issues/8125)), closed dropdown-style multi-selection ([#1165](https://github.com/orbeon/orbeon-forms/issues/1165)), unified native searchable popovers replacing Select2, one-level choice grouping ([#8132](https://github.com/orbeon/orbeon-forms/issues/8132)), and dynamic choice sources bound to datasets, repeated grids/sections, or XPath expressions ([#8156](https://github.com/orbeon/orbeon-forms/issues/8156)).
- **[Dropdown with "Other"](../form-runner/component/open-select1.md)**: Defaults cleanly to "Please select" and reveals the custom text input only when "Other" is chosen ([#8148](https://github.com/orbeon/orbeon-forms/issues/8148)).

![Dynamic Multiselect and dropdown controls](images/2026.1/controls-dropdowns.webp)

- **[Toggle Switch (`fr:switch-input`)](../form-runner/component/switch-input.md)**: Modern on/off switch alternative to a single checkbox ([#8027](https://github.com/orbeon/orbeon-forms/issues/8027)).
- **[Color Selector (`fr:color`)](../form-runner/component/color.md)**: Native-friendly color picker with a unified color palette shared with Image Annotation and Formatted Text Area ([#8028](https://github.com/orbeon/orbeon-forms/issues/8028)).
- **[Star Rating (`fr:rating`)](../form-runner/component/rating.md)**: Interactive star rating control ([#6540](https://github.com/orbeon/orbeon-forms/issues/6540)).
- **[Scale (`fr:scale`)](../form-runner/component/scale.md)**: Numbered Likert/opinion scale control with customizable endpoints ([#8070](https://github.com/orbeon/orbeon-forms/issues/8070)).

![Toggle Switch, Color Selector, Star Rating, and Linear Scale controls](images/2026.1/controls-boolean-rating-color.webp)

#### Date and time

- **[Date Range (`fr:date-range`)](../form-runner/component/date-range.md)**: Select a start and end date as a single coordinated control ([#8092](https://github.com/orbeon/orbeon-forms/issues/8092)).
- **[Partial / Approximate Date (`fr:partial-date`)](../form-runner/component/partial-date.md)**: Capture incomplete or approximate dates (year only, year and month, or full date) with optional qualifiers and intervals ([#8124](https://github.com/orbeon/orbeon-forms/issues/8124)).
- **[Year and Month/Year](../form-runner/component/year-and-month-year.md)**: Purpose-built controls for capturing partial dates such as graduation year or card expiration ([#8029](https://github.com/orbeon/orbeon-forms/issues/8029)).
- **[Duration (`fr:duration`)](../form-runner/component/duration.md)**: Structured input for ISO 8601 time durations ([#8088](https://github.com/orbeon/orbeon-forms/issues/8088)).
- **Configurable date format per field/form & client timezone adjustment**: Customize date ordering, separators, and padding directly per field or form ([#5631](https://github.com/orbeon/orbeon-forms/issues/5631)) ([Date doc](../form-runner/component/date.md)), adjust date/time values to the browser timezone ([#7519](https://github.com/orbeon/orbeon-forms/issues/7519)), and format `fr:datetime` consistently in readonly modes ([#7850](https://github.com/orbeon/orbeon-forms/issues/7850)) ([Date and Time doc](../form-runner/component/date-and-time.md)).

![Date formats, Month/Year, Year, Date Range, and Duration controls](images/2026.1/controls-date-time.webp)

#### Signatures and agreements

- **[Typed Signature (`fr:typed-signature`)](../form-runner/component/typed-signature.md) & [Agreement Checkbox (`fr:agreement-checkbox`)](../form-runner/component/agreement-checkbox.md)**: Lightweight signature and consent controls complementing the existing [Handwritten Signature](../form-runner/component/handwritten-signature.md) component ([#7092](https://github.com/orbeon/orbeon-forms/issues/7092)).

![Typed Signature, Agreement Checkbox, and Handwritten Signature controls](images/2026.1/controls-signatures.webp)

#### Media, attachments, and machine-readable codes

- **[Multiple Image Attachment, Lightbox & Summary thumbnails](../form-runner/component/image-attachment.md)**: Upload, preview, and manage multiple images in a grid or carousel layout ([#7629](https://github.com/orbeon/orbeon-forms/issues/7629)), configure display sizes for single Image Attachment and static Image controls, inspect images full-size in a lightbox, and show thumbnails on the Summary page.
- **[Rebuilt Image Annotation (`fr:wpaint`)](../form-runner/component/image-annotation.md)**: Rebuilt from the ground up on native HTML5 Canvas (replacing legacy `wPaint` and jQuery UI) with a docked top toolbar, Pen, Highlighter, Arrow, Line, Rectangle, Ellipse, inline Text, Eraser, Stroke/Fill color pickers with custom color wheel, Undo/Redo, Clear, dark mode support, and an integrated attachment footer ([#8145](https://github.com/orbeon/orbeon-forms/issues/8145)).
- **[Smoother attachment uploads](../form-runner/component/attachment.md)**: Click anywhere on the drop area to open the file picker ([#8082](https://github.com/orbeon/orbeon-forms/issues/8082)), display available upload size ([#6829](https://github.com/orbeon/orbeon-forms/issues/6829)), clearer upload-in-progress feedback ([#7288](https://github.com/orbeon/orbeon-forms/issues/7288)), and inline feedback on rejected files ([#4294](https://github.com/orbeon/orbeon-forms/issues/4294), [#7575](https://github.com/orbeon/orbeon-forms/issues/7575)).

![Multiple Image Attachments (grid and carousel)](images/2026.1/controls-images.webp)

![Image Attachment lightbox viewer](images/2026.1/controls-image-lightbox.webp)

<figure><img src="../form-runner/images/control-image-annotation-2026-dark.webp" alt="Rebuilt Image Annotation component in dark mode" width="559"></figure>

- **[Audio](../form-runner/component/audio.md) & [Audio Attachment](../form-runner/component/audio-attachment.md)**: Embed static audio or upload and play back audio recordings directly inside a form ([#8072](https://github.com/orbeon/orbeon-forms/issues/8072)).

![Static Audio and Audio Attachment controls](images/2026.1/controls-audio-video.webp)

- **[QR Code (`fr:qr-code`)](../form-runner/component/qr-code.md) & [Barcode (`fr:barcode`)](../form-runner/component/barcode.md)**: Output controls that dynamically render scannable QR codes and barcodes from form data ([#8091](https://github.com/orbeon/orbeon-forms/issues/8091), [#8093](https://github.com/orbeon/orbeon-forms/issues/8093)), alongside the clickable **[Hyperlink](../form-runner/component/hyperlink.md)** output control ([#2037](https://github.com/orbeon/orbeon-forms/issues/2037)).

![Hyperlink, QR Code, and Barcode output controls](images/2026.1/controls-utility.webp)

#### Control upgrades

- **[Formatted Text Area](../form-runner/component/rich-text-editor.md)**: Switched to license-friendly HugeRTE ([#4632](https://github.com/orbeon/orbeon-forms/issues/4632)), full UI localization matching the form language ([#5085](https://github.com/orbeon/orbeon-forms/issues/5085)), incremental mode support ([#1424](https://github.com/orbeon/orbeon-forms/issues/1424)), dark mode link dialog ([#8128](https://github.com/orbeon/orbeon-forms/issues/8128)), and clean wrapping in readonly mode.
- **[Autosize Text Area (`fr:autosize-textarea`)](../form-runner/component/autosize-textarea.md)**: Uses native CSS `field-sizing: content` for smoother, dependency-free auto-growing text areas.
- **[Captcha components](../form-runner/component/captcha.md)**: Updated `fr:*` component QNames, automatic verification, and credential configuration through the Configuration page ([#2745](https://github.com/orbeon/orbeon-forms/issues/2745)).
- **Built-in defaults & full localization**: [US SSN](../form-runner/component/us-ssn.md) controls enable field-level encryption at rest by default ([#7914](https://github.com/orbeon/orbeon-forms/issues/7914)), [Timestamp](../form-runner/component/timestamp.md) supports `field-width` ([#8040](https://github.com/orbeon/orbeon-forms/issues/8040)), and all XBL components are fully localized across all supported Form Runner and Form Builder languages ([#7725](https://github.com/orbeon/orbeon-forms/issues/7725)).

---

### A richer Form Runner experience

#### Detail page

- **Previous/Next navigation through Summary search results**: When opening a record from the Summary page, navigate directly to the previous or next matching record from the Detail page navbar — and return to the Summary page with your search criteria and page preserved ([#5407](https://github.com/orbeon/orbeon-forms/issues/5407)) ([doc](../form-runner/feature/navbar.md#search-navigation)).

<figure><img src="../form-runner/images/navbar-search-navigation.webp" alt="Detail page search navigation" width="640"></figure>

- **Drag-and-drop row reordering in repeated grids**: Reorder rows in repeated grids intuitively by dragging and dropping with a clear horizontal drop target indicator ([#2461](https://github.com/orbeon/orbeon-forms/issues/2461)) ([doc](../form-builder/repeated-grids.md)).

![Repeated grid with drag-and-drop row handles](images/2026.1/repeated-grid-dnd.webp)

- **Clear Value When Hidden**: Immediately clear the values of hidden (non-relevant) controls, configurable via `oxf.fr.detail.nonrelevant.*.*`, Form/Section/Grid/Control Settings in Form Builder, and the XForms `xxf:nonrelevant` MIP ([#2760](https://github.com/orbeon/orbeon-forms/issues/2760)) ([Form Runner doc](../configuration/properties/form-runner-detail-page.md#clearing-values-of-hidden-controls), [XForms doc](../xforms/binds.md#handling-of-non-relevant-values)).
- **Better feedback and layout options**:
  - Optionally display the form thumbnail in Summary and Detail page headers ([#8127](https://github.com/orbeon/orbeon-forms/issues/8127)).
  - Horizontal control labels aligned beside fields ([#2865](https://github.com/orbeon/orbeon-forms/issues/2865)) and vertical/horizontal cell alignment ([#6706](https://github.com/orbeon/orbeon-forms/issues/6706)).
  - Ephemeral messages stay visible even when scrolled away from the bottom of the page ([#6227](https://github.com/orbeon/orbeon-forms/issues/6227)) ([doc](../form-runner/feature/ephemeral-messages.md)).
  - The unsaved-changes status icon updates immediately on non-incremental field edits ([#6975](https://github.com/orbeon/orbeon-forms/issues/6975)).
  - Configure `initial-focus` directly in Form Builder ([#7925](https://github.com/orbeon/orbeon-forms/issues/7925)).

#### Summary and Forms pages

- **Dynamic Summary page (`xxf:dynamic`)**: The [Summary page](../form-runner/feature/summary-page.md) now uses dynamic rendering so richer controls — including image thumbnails and dataset-, repeat-, XPath-, and open-selection controls — display and filter cleanly in summary columns ([#6481](https://github.com/orbeon/orbeon-forms/issues/6481), [#8156](https://github.com/orbeon/orbeon-forms/issues/8156), [#8125](https://github.com/orbeon/orbeon-forms/issues/8125)).
- **Configurable Summary column order**: Specify the exact display order of Summary page columns ([#3958](https://github.com/orbeon/orbeon-forms/issues/3958)), with locked column widths that stay steady across pagination on Summary, [Published Forms](../form-runner/feature/published-forms-page.md), and [Forms Admin](../form-runner/feature/forms-admin-page.md) tables.
- **Role-based metadata columns**: Show or hide Summary page metadata columns based on user roles ([#7553](https://github.com/orbeon/orbeon-forms/issues/7553)).
- **Faster search and cleaner URLs**: Press `/` on the Summary page to jump straight to the search field ([#7620](https://github.com/orbeon/orbeon-forms/issues/7620)) ([doc](../form-runner/feature/keyboard-shortcuts.md)), use autocomplete for Application and Form Name on the Forms and Admin pages ([#7917](https://github.com/orbeon/orbeon-forms/issues/7917)), and enjoy cleaner URLs without redundant `?form-version=` parameters ([#7514](https://github.com/orbeon/orbeon-forms/issues/7514), [#7947](https://github.com/orbeon/orbeon-forms/issues/7947)).

![Summary page with image attachment thumbnails](images/2026.1/summary-page-thumbnails.webp)

#### Wizard, Confirmation page, Revision History, and demo forms

- **[Wizard](../form-runner/feature/wizard-view.md)**: Option to hide the table of contents completely ([#7960](https://github.com/orbeon/orbeon-forms/issues/7960)), automatically mark visited sections with no required fields as completed ([#7494](https://github.com/orbeon/orbeon-forms/issues/7494)), and control whether `fr-wizard-page` updates in the URL ([#7460](https://github.com/orbeon/orbeon-forms/issues/7460)).
- **[Confirmation page](../form-runner/feature/confirmation-page.md) & [singleton forms](../form-runner/advanced/singleton-form.md)**: Choose which PDF template to download on the Confirmation page ([#7538](https://github.com/orbeon/orbeon-forms/issues/7538)), and optionally display a message when data already exists for a singleton form ([#7591](https://github.com/orbeon/orbeon-forms/issues/7591)).
- **[Revision History](../form-runner/feature/revision-history.md)**: Track workflow stage changes ([#7911](https://github.com/orbeon/orbeon-forms/issues/7911)), support section templates in Revision History ([#8151](https://github.com/orbeon/orbeon-forms/issues/8151)) ([API doc](../form-runner/api/persistence/revision-history.md)), and disable version history on a per-app or per-form basis ([#7342](https://github.com/orbeon/orbeon-forms/issues/7342)).
- **Refreshed multilingual demo forms**: Demo forms are organized in a dedicated `orbeon-demos` app with cohesive vector thumbnails, expanded sample datasets, full French localization across all demo forms and the global library, six new real-life vertical demo forms, and six new interactive feature-showcase forms.

---

### Administration, analytics, and configuration

Orbeon Forms 2026.1 introduces built-in administrative tools — all accessible from the new Admin card and navbar menu — giving teams direct visibility and control over their running deployment.

#### Admin Console (`/fr/console`)

A new real-time **[Admin Console](../form-runner/feature/admin-console.md)** (PE) gives administrators an immediate view into the health and resource usage of a running Orbeon Forms server:

- **Summary overview cards**: Live snapshots of **JVM Heap Memory**, **Estimated Cache Heap**, **Cache Disk Stores**, and **Sessions & Live Documents**.
- **Caches & State Stores**: Inspect every cache and state store (engine, heap and total entries, configured limits and expiration, estimated heap size, disk store files, hits/misses, hit rate, and evictions) with direct management actions.
- **XForms Static States & Live XForms Documents**: Drill into compiled static states and active live documents grouped by request path or individual instance.
- **JVM & Runtime**: View runtime and memory flags, JVM memory pools, and garbage collector activity directly in the browser.

![Admin Console](images/2026.1/admin-console.webp)

#### Forms Analytics (`/fr/analytics`) and Form Data Analytics (`/fr/<app>/<form>/analytics`)

Orbeon Forms 2026.1 introduces two built-in analytics consoles (PE):

- **[Forms Analytics Console](../form-runner/feature/forms-analytics.md) (`/fr/analytics`)**: Runtime insight into how forms are used across your deployment — tracking active form sessions, opened sessions over time, submissions, errors, abandonment, users, timings, and compiled form definitions in memory, with searchable app and form filters ([#1946](https://github.com/orbeon/orbeon-forms/issues/1946)).
- **[Form Data Analytics page](../form-runner/feature/form-data-analytics.md) (`/fr/<app>/<form>/analytics`)**: Per-form analytics over submitted records showing submitted data counts, indexed fields, average field fill rates, latest activity, and interactive breakdowns (charts and min/avg/median/max/sum/date-range statistics) across Yes/No, single and multiple choice, numeric, date/time, and text fields ([#8134](https://github.com/orbeon/orbeon-forms/issues/8134)).

![Forms Analytics console](images/2026.1/forms-analytics.webp)

![Form Data Analytics console](images/2026.1/form-data-analytics.webp)

#### Configuration page (`/fr/orbeon/configuration`)

A dedicated web **[Configuration page](../configuration/configuration-ui.md)** lets administrators view and manage Orbeon Forms configuration properties directly in the browser instead of manually editing `properties-local.xml` ([#2238](https://github.com/orbeon/orbeon-forms/issues/2238)):

- **Organized categories and visual editors**: 3-pane Standard Settings with override scopes (Global, App, Form, and Profile-only overrides), including **Appearance & Theme** with the built-in **[Theme Editor](../form-runner/styling/theme-editor.md)** ([#7640](https://github.com/orbeon/orbeon-forms/issues/7640)), a promoted **Permissions Editor** ([#5437](https://github.com/orbeon/orbeon-forms/issues/5437)), a visual **[PDF Header/Footer Editor](../form-runner/feature/pdf-automatic-header-footer.md#visual-pdf-header-and-footer-editor)** ([#5660](https://github.com/orbeon/orbeon-forms/issues/5660)), **[Buttons Editor](../form-builder/buttons-editor.md)**, **[Process Editor](../form-builder/process-editor.md)**, **Caches**, **S3 Storage**, **Captcha**, **Email**, **AI Assistant**, and **MCP**.
- **Encrypted secrets and root key rotation**: Dedicated **Encryption & Secrets** management and write-only secret dialogs to manage field-level encryption and access token passwords, S3, Captcha, Email, AI Assistant, and MCP credentials, and user-defined integration secrets (`fr:secret()`), encrypted at rest with a root key (`oxf.crypto.root.key`) and zero-downtime root key rotation ([#2745](https://github.com/orbeon/orbeon-forms/issues/2745)) ([doc](../configuration/advanced/secrets.md)).

![Configuration page](images/2026.1/configuration-ui.webp)

#### Access control and configuration reuse

- **Orthogonal per-page admin access control**: Built-in administrative pages (`/fr/admin`, `/fr/orbeon/configuration`, `/fr/console`, `/fr/analytics`, and `/fr/<app>/<form>/analytics`) are denied by default and governed by independent per-page role properties (`oxf.fr.configuration.roles` *(boot-only)*, `oxf.fr.console.roles`, `oxf.fr.forms-admin.roles`, and `oxf.fr.analytics.roles.*.*`) ([#2905](https://github.com/orbeon/orbeon-forms/issues/2905)) ([doc](../form-runner/access-control/pages.md)).
- **Property profiles**: Define reusable named property profiles and apply them across forms and environments to eliminate repetitive XML configuration ([#7841](https://github.com/orbeon/orbeon-forms/issues/7841)) ([doc](../configuration/properties/property-profiles.md)).
- **XBL resource overrides & favicon**: Override resources defined inside XBL components ([#3235](https://github.com/orbeon/orbeon-forms/issues/3235)) and customize the application favicon with `oxf.fr.favicon.uri.*.*` ([#5567](https://github.com/orbeon/orbeon-forms/issues/5567)).

---

### Documents, exports, email, S3, and processes

#### PDF and PDF/A

- **Native CSS variables in PDF generation**: Upgraded OpenHTMLtoPDF with native CSS variable support, replacing static CSS preprocessing approximation ([#7761](https://github.com/orbeon/orbeon-forms/issues/7761), [#7834](https://github.com/orbeon/orbeon-forms/issues/7834)).
- **Visual PDF header/footer editor**: Configure automatic PDF headers and footers visually in Form Builder and on the Configuration page instead of hand-writing CSS `@page` rules ([#5660](https://github.com/orbeon/orbeon-forms/issues/5660)) ([doc](../form-runner/feature/pdf-automatic-header-footer.md#visual-pdf-header-and-footer-editor)).
- **Stronger PDF/A conformance**: CMYK, 16-bit, and ICC-profiled images ([#8054](https://github.com/orbeon/orbeon-forms/issues/8054)), `U+FEFF` characters ([#8055](https://github.com/orbeon/orbeon-forms/issues/8055)), non-Gregorian server locales ([#8052](https://github.com/orbeon/orbeon-forms/issues/8052)), long documents in PDF/A-1a and 1b ([#8053](https://github.com/orbeon/orbeon-forms/issues/8053)), alert icons in PDF/A-2a and 3a ([#8150](https://github.com/orbeon/orbeon-forms/issues/8150)), color profiles, and transparency ([#7998](https://github.com/orbeon/orbeon-forms/issues/7998)) are handled cleanly for PDF/A validation, and automatic PDFs no longer contain an empty interactive AcroForm ([#7394](https://github.com/orbeon/orbeon-forms/issues/7394)) ([doc](../form-runner/feature/pdf-automatic.md#pdf-a-conformance)).
- **Faster PDF generation & multiple PDF attachments**: Improved PDF generation performance ([#7681](https://github.com/orbeon/orbeon-forms/issues/7681)) and support for sending multiple PDFs in a single `email()` action ([#7854](https://github.com/orbeon/orbeon-forms/issues/7854)).

#### Excel and data export/import

- **Faster, cleaner exports**: Significantly faster [Excel export with data](../form-runner/feature/excel-xml-export.md) ([#7840](https://github.com/orbeon/orbeon-forms/issues/7840)), column ordering matching the Summary page ([#7583](https://github.com/orbeon/orbeon-forms/issues/7583)), `POST`-based exports to avoid URL length limits ([#7459](https://github.com/orbeon/orbeon-forms/issues/7459)), and meaningful ZIP export filenames ([#6107](https://github.com/orbeon/orbeon-forms/issues/6107)).
- **Detailed Excel import validation errors**: Report granular validation error details when [importing Excel data](../form-runner/feature/excel-xml-import.md) ([#3249](https://github.com/orbeon/orbeon-forms/issues/3249)).

#### Amazon S3, email, and processes

- **Amazon S3 integration**: New [`send-s3()`](../form-runner/advanced/buttons-and-processes/actions-form-runner-send-s3.md) process action to store form data directly in S3 ([#7478](https://github.com/orbeon/orbeon-forms/issues/7478)), S3 storage configuration and encrypted credentials in the Configuration page ([#2745](https://github.com/orbeon/orbeon-forms/issues/2745)), a [migration tool](../form-runner/persistence/db-to-s3-attachment-migration.md) to move attachments from a relational database to S3 ([#7113](https://github.com/orbeon/orbeon-forms/issues/7113)), and support for non-standard regions and path-style access ([#7501](https://github.com/orbeon/orbeon-forms/issues/7501), [#7466](https://github.com/orbeon/orbeon-forms/issues/7466)) ([doc](../form-runner/feature/s3.md)).
- **Email reliability**: Configurable SMTP `HELO`/`EHLO` name ([#7890](https://github.com/orbeon/orbeon-forms/issues/7890)) and timeouts ([#7163](https://github.com/orbeon/orbeon-forms/issues/7163)), SMTP with TLS or SSL without credentials ([#8129](https://github.com/orbeon/orbeon-forms/issues/8129)) ([doc](../configuration/properties/form-runner-email.md)), Configuration page credential management ([#2745](https://github.com/orbeon/orbeon-forms/issues/2745)), and user notification when sending an email fails ([#367](https://github.com/orbeon/orbeon-forms/issues/367)).
- **Processes & diagnostics**: New [`log()`](../form-runner/advanced/buttons-and-processes/actions-form-runner-log.md) process action ([#7781](https://github.com/orbeon/orbeon-forms/issues/7781)), retry mechanism with backoff ([#7842](https://github.com/orbeon/orbeon-forms/issues/7842)), clarified `success`/`failure` semantics ([#6137](https://github.com/orbeon/orbeon-forms/issues/6137)), secret support for [`send()`](../form-runner/advanced/buttons-and-processes/actions-form-runner-send.md) headers ([#2745](https://github.com/orbeon/orbeon-forms/issues/2745)), and richer contextual error reporting for process failures ([#7908](https://github.com/orbeon/orbeon-forms/issues/7908), [#7907](https://github.com/orbeon/orbeon-forms/issues/7907)).

---

### Security, APIs, offline, accessibility, and platform modernization

#### Security hardening

- **Orthogonal per-page admin access control**: Administrative pages are denied by default and protected by independent per-page role properties, with boot-only `oxf.fr.configuration.roles` preventing privilege escalation or accidental lockout ([#2905](https://github.com/orbeon/orbeon-forms/issues/2905)) ([doc](../form-runner/access-control/pages.md)).
- **Encrypted configuration secrets and scoped `fr:secret()` access**: Store operational keys (`oxf.fr.field-encryption.password`, `oxf.fr.access-token.password`), built-in service credentials (S3, Captcha, Email, AI Assistant, MCP), and form integration secrets encrypted in the database (`PBKDF2WithHmacSHA256` and policy-bound `AES-256-GCM`), with boot secret import, container `*_FILE` secret-mount support, zero-downtime root key rotation, Secret pickers in Form Builder editors, and fine-grained `Disabled` / `HTTP Services only` (default, with allowed URL prefixes) / `Form XPath` access policies ([#2745](https://github.com/orbeon/orbeon-forms/issues/2745)) ([doc](../configuration/advanced/secrets.md)).
- **FIPS 140-3 compliance and attachment re-encryption**: Standard JCA cryptography (`PBKDF2WithHmacSHA256` + `AES-256-GCM`), `BCFIPS` approved-only mode compatibility, `SHA256withRSA` PE license verification, in-place re-encryption of both XML fields and binary attachments, and omission of plaintext hashes for encrypted attachments ([#7790](https://github.com/orbeon/orbeon-forms/issues/7790), [#8147](https://github.com/orbeon/orbeon-forms/issues/8147), [#7192](https://github.com/orbeon/orbeon-forms/issues/7192)) ([doc](../configuration/advanced/fips.md)).
- **Restricted XPath functions in user forms**: User-authored formulas now run with a restricted allow-list of XPath functions by default, blocking potentially dangerous or internal functions unless explicitly re-allowed ([#7266](https://github.com/orbeon/orbeon-forms/issues/7266)) ([doc](../configuration/properties/form-runner-allowed-functions.md)).
- **Safer uploads and emails**: File extension is the source of truth for attachment validation ([#7698](https://github.com/orbeon/orbeon-forms/issues/7698)), HTML email templates escape non-HTML values ([#7971](https://github.com/orbeon/orbeon-forms/issues/7971)), attachment URLs are strictly validated ([#7970](https://github.com/orbeon/orbeon-forms/issues/7970)), and header line breaks are normalized ([#7969](https://github.com/orbeon/orbeon-forms/issues/7969)).
- **Request, session, and deployment hardening**: Configurable Ajax request body size limit ([#7974](https://github.com/orbeon/orbeon-forms/issues/7974)), early rejection of requests for unknown modes ([#8111](https://github.com/orbeon/orbeon-forms/issues/8111)), Form Builder `/new` and Publish API permission checks ([#7997](https://github.com/orbeon/orbeon-forms/issues/7997), [#7990](https://github.com/orbeon/orbeon-forms/issues/7990)), `list` permission enforcement for Detail navigation and Landing data cards ([#8239](https://github.com/orbeon/orbeon-forms/issues/8239)), disabling the `orbeon/configuration` Summary page ([#8231](https://github.com/orbeon/orbeon-forms/issues/8231)), `Orbeon-Token` enforcement for `fr-keep-form-session` ([#8083](https://github.com/orbeon/orbeon-forms/issues/8083)), stricter authorizer URLs and Java embedding session isolation ([#7957](https://github.com/orbeon/orbeon-forms/issues/7957), [#7948](https://github.com/orbeon/orbeon-forms/issues/7948)), improved internal token management and sensitive property filtering ([#7944](https://github.com/orbeon/orbeon-forms/issues/7944), [#7931](https://github.com/orbeon/orbeon-forms/issues/7931), [#7929](https://github.com/orbeon/orbeon-forms/issues/7929)), and a dedicated PostgreSQL user in Docker images ([#8084](https://github.com/orbeon/orbeon-forms/issues/8084)).

#### Developer APIs, XPath, and embedding

- **New and enhanced XPath functions**: `xxf:csv-to-xml()` and `xxf:xml-to-csv()` for working with CSV data ([#6826](https://github.com/orbeon/orbeon-forms/issues/6826)) ([doc](../xforms/xpath/extension-csv.md)), `fr:process-dateTime()` ([#7480](https://github.com/orbeon/orbeon-forms/issues/7480)), `fr:secret()` ([#2745](https://github.com/orbeon/orbeon-forms/issues/2745)) ([doc](../xforms/xpath/extension-form-runner.md)), and non-atomizing `item()*` support for `xxf:is-blank()` and `xxf:non-blank()` ([#8163](https://github.com/orbeon/orbeon-forms/issues/8163)) ([doc](../xforms/xpath/extension-util.md)).
- **Client-side DOM lifecycle events**: New public `orbeon:event-queued`, `orbeon:updates-applied`, `orbeon:form-loaded`, and `orbeon:error` events ([#7634](https://github.com/orbeon/orbeon-forms/issues/7634), [#7666](https://github.com/orbeon/orbeon-forms/issues/7666)) ([doc](../xforms/client-side-javascript-api.md)).
- **Persistence & Search APIs**: Localized indexed value support (`<lang>` and `<lang>*</lang>`) in the Search API ([#8192](https://github.com/orbeon/orbeon-forms/issues/8192)) ([doc](../form-runner/api/persistence/search.md#language)), batched filtering by application/form pairs in the Form Metadata API ([#1795](https://github.com/orbeon/orbeon-forms/issues/1795)) ([doc](../form-runner/api/persistence/forms-metadata.md#filtering-by-application-and-form-pairs)), section template support in the Revision History API ([#8151](https://github.com/orbeon/orbeon-forms/issues/8151)) ([doc](../form-runner/api/persistence/revision-history.md)), and a new persistence API for distinct application/form/version values ([#6573](https://github.com/orbeon/orbeon-forms/issues/6573)) ([doc](../form-runner/api/persistence/README.md)).
- **Embedding & media types**: Propagate request parameters to custom modes ([#7803](https://github.com/orbeon/orbeon-forms/issues/7803)), isolated Bootstrap JavaScript for embedded forms ([#7809](https://github.com/orbeon/orbeon-forms/issues/7809)), Jakarta package support in the Liferay proxy portlet ([#7994](https://github.com/orbeon/orbeon-forms/issues/7994)) ([doc](../form-runner/link-embed/liferay-proxy-portlet.md)), and built-in GeoJSON (`application/geo+json`) media type support ([#8198](https://github.com/orbeon/orbeon-forms/issues/8198)).
- **[XForms Inspector](../form-runner/component/xforms-inspector.md)**: Open and close with `Shift-F12` ([#7714](https://github.com/orbeon/orbeon-forms/issues/7714)) and remember the previously selected model and instance ([#7713](https://github.com/orbeon/orbeon-forms/issues/7713)).

#### Offline and accessibility

- **[Offline forms](../form-runner/link-embed/offline-embedding-api.md)**: 2026 theme and bundled form thumbnails in offline mode, client-side image transformations on upload ([#7859](https://github.com/orbeon/orbeon-forms/issues/7859)), attachment downloads in new offline sessions ([#7154](https://github.com/orbeon/orbeon-forms/issues/7154)), and `xxf:excluded-dates` support.
- **Accessibility**: `oxf.xforms.a11y.focus-on-groups` defaults to `false` so tabbing lands directly on interactive controls inside groups ([#8149](https://github.com/orbeon/orbeon-forms/issues/8149)) ([doc](../configuration/properties/xforms.md#focus-on-control-groups)); accessible names for `xxf:dialog` ([#8189](https://github.com/orbeon/orbeon-forms/issues/8189)), arrow-key navigation in dropdown menus ([#8199](https://github.com/orbeon/orbeon-forms/issues/8199)), accessible labels/popovers on validation badges ([#5704](https://github.com/orbeon/orbeon-forms/issues/5704)), WCAG AA link contrast in the 2025 theme ([#8234](https://github.com/orbeon/orbeon-forms/issues/8234)), screen reader announcements for inline and modal loading indicators ([#7722](https://github.com/orbeon/orbeon-forms/issues/7722)), incomplete wizard sections ([#7454](https://github.com/orbeon/orbeon-forms/issues/7454)), and section names alongside field labels ([#7451](https://github.com/orbeon/orbeon-forms/issues/7451)); semantic `h2`/`h3` section headings in Form Builder ([#7870](https://github.com/orbeon/orbeon-forms/issues/7870)); and a proper `main` landmark ([#7449](https://github.com/orbeon/orbeon-forms/issues/7449)).

#### Platform modernization and performance

- **Modern runtime stack**: Java 17 baseline with Java 25 support ([#7683](https://github.com/orbeon/orbeon-forms/issues/7683), [#7933](https://github.com/orbeon/orbeon-forms/issues/7933)), Bootstrap 5.3 upgrade ([#1670](https://github.com/orbeon/orbeon-forms/issues/1670), [#7822](https://github.com/orbeon/orbeon-forms/issues/7822)), Apache HttpClient 5 ([#7783](https://github.com/orbeon/orbeon-forms/issues/7783)), Redisson 4.9.0 with Apache Fory (`ForyCodec`) for Redis replication ([doc](../installation/replication.md#redis-configuration)), Apache POI 6.0, MSV migrated to Scala ([#8000](https://github.com/orbeon/orbeon-forms/issues/8000)), and removal of legacy YUI, Select2 ([#8156](https://github.com/orbeon/orbeon-forms/issues/8156)), `wPaint`/jQuery UI ([#8145](https://github.com/orbeon/orbeon-forms/issues/8145)), Underscore.js, Silk and PixelMixer icons, and remaining direct jQuery usage ([#1599](https://github.com/orbeon/orbeon-forms/issues/1599), [#5436](https://github.com/orbeon/orbeon-forms/issues/5436), [#5616](https://github.com/orbeon/orbeon-forms/issues/5616), [#5617](https://github.com/orbeon/orbeon-forms/issues/5617), [#6096](https://github.com/orbeon/orbeon-forms/issues/6096), [#7658](https://github.com/orbeon/orbeon-forms/issues/7658)).
- **Memory and performance**: Lazy tab-pane mounting in `fr:tabbable` (Configuration page, Form Settings, Control Settings, and Landing Demos tab), optimized Landing page loading and relational form/search queries ([#2777](https://github.com/orbeon/orbeon-forms/issues/2777)), compact static analysis attribute storage reducing memory footprint ([#7252](https://github.com/orbeon/orbeon-forms/issues/7252)), faster reindexing when indexed controls haven't changed ([#6914](https://github.com/orbeon/orbeon-forms/issues/6914)), improved `<p:choose>` pipeline caching ([#7471](https://github.com/orbeon/orbeon-forms/issues/7471)), faster `HistoryDiff` loading ([#7306](https://github.com/orbeon/orbeon-forms/issues/7306)), primary keys on all SQL DDL tables ([#6756](https://github.com/orbeon/orbeon-forms/issues/6756)), and externalized Infinispan 16.2 configuration with a separate static-state store, passivated state cleanup on session destroy, and tuned cache limits ([#7431](https://github.com/orbeon/orbeon-forms/issues/7431), [#1990](https://github.com/orbeon/orbeon-forms/issues/1990), [#7572](https://github.com/orbeon/orbeon-forms/issues/7572), [#1973](https://github.com/orbeon/orbeon-forms/issues/1973), [#1572](https://github.com/orbeon/orbeon-forms/issues/1572), [#8106](https://github.com/orbeon/orbeon-forms/issues/8106)).

---

## Compatibility and upgrade notes

### Relational database upgrade

Between [Orbeon Forms 2025.1](orbeon-forms-2025.1.md) and 2026.1, you need to upgrade the database schema. For details, see [Relational database schema](../form-runner/persistence/relational-db-schema.md).

In addition, for existing multilingual forms in Form Builder to show language-specific titles and descriptions on the Form Builder Summary page and in the New Form template picker ([#8192](https://github.com/orbeon/orbeon-forms/issues/8192)), reindex Form Builder data (either via the [reindexing service](../form-runner/api/persistence/reindexing.md) for `orbeon/builder` version `1`, or via a full reindex).

### Allowed XPath functions in user forms

Orbeon Forms 2026.1 restricts by default which XPath functions can be called in expressions and formulas authored in user forms ([#7266](https://github.com/orbeon/orbeon-forms/issues/7266)).

Starting with this release, user forms operate under a restricted XPath function library by default. Potentially dangerous or internal functions are blocked out of the box, including:

* `xxf:instance()`
* `xxf:get-request-attribute()` / `xxf:set-request-attribute()`
* `xxf:get-session-attribute()` / `xxf:set-session-attribute()`
* `fn:doc()`, `fn:collection()`, and `fn:unparsed-text()`
* `fn:environment-variable()` and `fn:available-environment-variables()`
* `xxf:call-xpl()`
* Java reflection methods (`java:*`)

**Backward incompatibility:** If you have existing forms that use any of these functions (for example, forms referencing `xxf:instance()` or `fn:doc()`), their expressions will now fail static compilation or runtime evaluation with an error indicating the function is not allowed.

To allow specific existing forms to continue using these functions, administrators can selectively re-allow functions per application and form name using the `oxf.fr.detail.formula.allowed-functions.<app>.<form>` property in `properties-local.xml`:

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.formula.allowed-functions.acme.expense-report"
    xmlns:xxf="http://orbeon.org/oxf/xml/xforms"
    xmlns:fn="http://www.w3.org/2005/xpath-functions"
    value="+xxf:instance"/>
```

To re-allow all functions and restore previous unrestricted behavior for a legacy form:

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.formula.allowed-functions.acme.legacy-form"
    value="-* *"/>
```

For full details, see:

* [Allowed XPath functions in Form Runner formulas](../configuration/properties/form-runner-allowed-functions.md)
* [Low-level XForms allowed functions configuration](../configuration/properties/xforms.md#allowed-xpath-functions)

### Environment variable XPath property deprecation

The [`oxf.xpath.environment-variable.enabled`](../configuration/properties/general.md#oxf.xpath.environment-variable.enabled) property is deprecated ([#2745](https://github.com/orbeon/orbeon-forms/issues/2745)):

* In Form Runner user forms, `fn:environment-variable()` is disallowed by default via [Allowed XPath functions](../configuration/properties/form-runner-allowed-functions.md) and can now be selectively allowed per form using `+fn:environment-variable` in `oxf.fr.detail.formula.allowed-functions.<app>.<form>` without setting `oxf.xpath.environment-variable.enabled`. For API keys and credentials, prefer encrypted configuration secrets and [`fr:secret()`](../xforms/xpath/extension-form-runner.md#frsecret) (see [Encrypted configuration secrets and root key rotation](../configuration/advanced/secrets.md)).
* In `properties-local.xml` attribute value templates (where supported), XPL pipelines, XSLT stylesheets, and unrestricted standalone XForms, `environment-variable()` is now enabled by default unless `oxf.xpath.environment-variable.enabled` is explicitly set to `false`.
* Environment variables starting with `ORBEON_CRYPTO_` are always blocked in XPath.

### Wizard separate table of contents property deprecation

The `oxf.xforms.xbl.fr.wizard.separate-toc` property and `<wizard-separate-toc>` form metadata element are deprecated in favor of `oxf.xforms.xbl.fr.wizard.toc.position` and `<wizard-toc-position>` ([#7960](https://github.com/orbeon/orbeon-forms/issues/7960)). Existing configurations using `separate-toc` continue to be supported.

### Cookie forwarding and session cookie name

In previous versions, Orbeon Forms assumed by convention that the first cookie listed in the `oxf.http.forward-cookies` property was the session cookie name. If that cookie was not found in the incoming request or did not match the session, Orbeon Forms synthesized a cookie using the session ID. This could inadvertently overwrite a custom cookie's value with the session ID.

Starting with this release:

* The session cookie name is no longer determined by the position of cookies in `oxf.http.forward-cookies`.
* A new property, `oxf.http.forward-cookies.session-cookie-name`, explicitly defines the session cookie name (defaulting to `JSESSIONID`).
* Non-session cookies listed in `oxf.http.forward-cookies` are always forwarded with their incoming values and will never have a session ID synthesized for them.
* Incoming cookies are parsed directly from the incoming `Cookie` header, ensuring custom cookies (such as JWT tokens) and container routing suffixes are preserved.

**Backward incompatibility:** If your application server uses a custom session cookie name other than `JSESSIONID` and you previously relied on placing it first in `oxf.http.forward-cookies`, you must now explicitly configure `oxf.http.forward-cookies.session-cookie-name`:

```xml
<property
    as="xs:string"
    name="oxf.http.forward-cookies.session-cookie-name"
    value="MYSESSIONID"/>
```

For more details, see [Cookies forwarding](../configuration/properties/properties-general-http-client.md#cookies-forwarding).

### Date and Time format in readonly modes

In previous versions, the Date and Time control (`fr:datetime`) used the global `oxf.xforms.format.output.dateTime` property to format its value in readonly modes (such as the Form Runner view mode and in PDF output). Because edit mode formats the date and time parts according to the Date and Time control configurations, the format shown in view mode often differed noticeably from edit mode.

Starting with this release:

* The Date and Time control in readonly modes no longer uses the `oxf.xforms.format.output.dateTime` property.
* Instead, it formats the value in readonly modes by combining the configured date format and time format (separated by a space):
  * Date format: from the `oxf.xforms.xbl.fr.date.output-format` property (or `oxf.xforms.format.input.date`)
  * Time format: from the `oxf.xforms.xbl.fr.time.output-format` property (or `oxf.xforms.format.input.time`)
* An `output-format` parameter can also be specified directly on `fr:datetime` or via `oxf.xforms.xbl.fr.datetime.output-format`.

**Backward incompatibility:** If you previously customized `oxf.xforms.format.output.dateTime` to adjust the appearance of the Date and Time control in readonly modes, this property will no longer affect the Date and Time control. You should instead configure the date and time formats using the Date and Time control properties (`oxf.xforms.xbl.fr.date.output-format` and `oxf.xforms.xbl.fr.time.output-format`), or configure `oxf.xforms.xbl.fr.datetime.output-format`.

For more details, see [Date and time component](../form-runner/component/date-and-time.md).

### U+FEFF characters in PDF

U+FEFF characters (zero width no-break space, byte order mark) are now removed from the text of the PDF ([\#8055](https://github.com/orbeon/orbeon-forms/issues/8055)). See [Zero width no-break space characters](../form-runner/feature/pdf-automatic.md#zero-width-no-break-space-characters).

### Focus on control groups

The `oxf.xforms.a11y.focus-on-groups` property now defaults to `false` instead of `true` ([#8149](https://github.com/orbeon/orbeon-forms/issues/8149)). When tabbing through a form, focus now moves directly to the first (or checked) radio button, first checkbox, or first focusable control inside a group, rather than stopping on the group container first.

To restore the previous behavior, set the property back to `true` in `properties-local.xml`:

```xml
<property
    as="xs:boolean"
    name="oxf.xforms.a11y.focus-on-groups"
    value="true"/>
```

For more details, see [Focus on control groups](../configuration/properties/xforms.md#focus-on-control-groups).

### CSS variables of the themes in the dark color scheme and in PDF files

The built-in themes now derive most of their colors from a few [main variables](../form-runner/styling/css-variables.md#main-variables), and declare each color which they derive again for the dark color scheme ([\#7639](https://github.com/orbeon/orbeon-forms/issues/7639)). So they have a dark value for almost all colors.

**Backward incompatibility:** With earlier versions, a custom CSS file which gave a value to a color that the theme derives from another variable, such as `--orbeon-label-color`, with the `.orbeon` selector, could change this color with both color schemes. Now, in the content of the form, this value applies to the light color scheme only: with the dark color scheme, the dark value of the theme applies. To change the color with the dark color scheme too, also set the variable with the `.orbeon .fr-color-scheme-dark` selector, and, if the color scheme can follow the system, with `.orbeon .fr-color-scheme-system` in a `@media (prefers-color-scheme: dark)` rule. Values which aren't colors, such as corners, fonts, and sizes, still apply to both color schemes.

The same rule holds for the themes which you define with properties: for a color, a `default` value applies to the light color scheme only, and a `dark` value to the dark color scheme. See [Default, dark, and print values](../form-runner/styling/themes.md#default-dark-and-print-values).

With the 2026 theme, PDF files also follow `accent-color` and the neutral colors, except where the theme sets a value of its own for PDF files, such as the black text and the white backgrounds. For example, another accent color also changes the color of the links in PDF files. To use other values in PDF files, set `print` values.

For more details, see [Main variables](../form-runner/styling/css-variables.md#main-variables) and [PDF files](../form-runner/styling/themes.md#pdf-files).

### Redis replication codec change (Redisson 4 / Apache Fory)

Orbeon Forms 2026.1 upgrades `orbeon-redis-jars.zip` to Redisson 4.9.0 and replaces Apache Fury (`fury-core`) with Apache Fory (`fory-core` 1.7.8), following Apache Fury's rename to Apache Fory and Redisson 4's removal of `FuryCodec`.

**Backward incompatibility:** If you use [Redis session and cache replication](../installation/replication.md#redis-configuration):

* Replace the JAR files in Tomcat's `lib` directory with those from the new `orbeon-redis-jars.zip` (removing the old `redisson-*-3.x`, `fury-core-*`, `guava-*`, and `failureaccess-*` JARs).
* Update `redisson-jcache.yaml` to use `org.redisson.codec.ForyCodec` instead of `org.redisson.codec.FuryCodec`:

```yaml
codec: !<org.redisson.codec.ForyCodec> {}
```

* Because `ForyCodec` is not wire-compatible with `FuryCodec`, flush existing Redis session/cache entries or drain sessions before switching nodes to Orbeon Forms 2026.1 (mixed-version rolling upgrades sharing the same Redis keys are not supported).
