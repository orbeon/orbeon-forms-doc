# Orbeon Forms 2026.1

__WORK IN PROGRESS! Orbeon Forms 2026.1 will be released later in December 2026.__

Orbeon Forms 2026.1 is a landmark release spanning the entire lifecycle of a form: a modernized look and theme system, a faster and more visual Form Builder, first-class AI integration through MCP and built-in AI Assistants, the largest expansion of built-in form controls in years, built-in administration, analytics, and configuration consoles, and stronger security on a modernized platform.

![Orbeon Forms 2026.1 theme](images/2026.1/theme-2026-light.webp)

## At a glance

- **[A fresh, modern look and theme system](#a-fresh-modern-look-and-theme-system)**: A new default 2026 theme, named themes and CSS variable-driven theming, a visual Theme Editor with live preview, a navbar light/dark mode selector, Form Builder dark mode, and a redesigned Landing page with unified published and in-progress forms.
- **[A supercharged Form Builder](#a-supercharged-form-builder)**: Quick-insert command palette, responsive device preview, top mini-toolbar, drag-and-drop for grids, sections, and rows, cell alignment and horizontal labels, in-place form title editing, formula syntax highlighting and clickable badges, Controls Overview report, Check Form validation, oversave protection, publish status tracking, autosave, outline view, single-section focus, and visual editors for actions, processes, buttons, and PDF headers/footers.
- **[AI-ready authoring and form filling: MCP and AI Assistants](#ai-ready-authoring-and-form-filling-mcp-and-ai-assistants)**: Built-in Form Builder and Form Runner MCP servers and WebMCP support, plus in-page AI Assistant chat drawers for authoring and filling forms (PE).
- **[A major expansion of form controls](#a-major-expansion-of-form-controls)**: Over twenty-five new and upgraded controls — including Markdown, Masked Input, Quantity, Dropdown with Search & Open Selection (with suggestions from existing records), Dropdown with "Other", Partial / Approximate Date, Choice Cards, Segmented Buttons, Toggle Switch, Star Rating, Scale, Date Range, Tags, Numeric Stepper, QR/Barcode outputs, Typed Signature (PE), Agreement Checkbox, Audio Attachment, a rebuilt Image Annotation control, and unified selection controls with grouped and dynamic choice sources.
- **[A richer Form Runner experience](#a-richer-form-runner-experience)**: Previous/next navigation through Summary search results from the Detail page, drag-and-drop row reordering in repeated grids, configurable Summary column order, immediate clearing of hidden control values, optional form thumbnails on Summary and Detail pages, dynamic Summary page rendering with image thumbnails, wizard enhancements, and refreshed multilingual demo forms.
- **[Administration, analytics, and configuration](#administration-analytics-and-configuration)**: New Admin Console for JVM memory, caches, and live documents; Forms Analytics and per-form Form Data Analytics consoles; a web Configuration page with built-in Theme, Permissions, Buttons, Process, and PDF Header/Footer editors; and orthogonal per-page admin role access control.
- **[Documents, exports, email, S3, and processes](#documents-exports-email-s3-and-processes)**: Native CSS variables and a visual header/footer editor for PDF generation, broad PDF/A conformance improvements, faster Excel exports with detailed import errors, `send-s3()` and DB-to-S3 migration, and stronger process diagnostics.
- **[Security, APIs, offline, accessibility, and platform modernization](#security-apis-offline-accessibility-and-platform-modernization)**: Orthogonal per-page admin access control, encrypted configuration secrets and `fr:secret()`, FIPS 140-3 compliance with attachment re-encryption, restricted XPath functions by default in user forms, upload and email hardening, localized Search API and batched Form Metadata API, CSV XPath functions, new client-side DOM lifecycle events, WCAG AA contrast, skip-to-main-content navigation, broad keyboard and screen reader improvements, Redisson 4 / Apache Fory replication, and major runtime and memory improvements.

---

## Major new features

### A fresh, modern look and theme system

#### New 2026 theme and refreshed UI

Orbeon Forms 2026.1 introduces a new default `2026` theme with a cleaner, more contemporary visual design across Form Runner and Form Builder:

- **WCAG AA contrast out of the box**: Designed for WCAG AA contrast in both light and dark modes, with ≥ 4.5:1 contrast for text, labels, hints, placeholders, links, and button labels, and ≥ 3:1 contrast for form control and button borders ([accessibility doc](../form-runner/feature/accessibility.md)).
- **Soft-tinted inline control alerts and refreshed Error Summary**: Validation messages stand out clearly with subtle callout styling, icons, and improved accessibility ([Error Summary doc](../form-runner/component/error-summary.md)).
- **Refined table of contents**: Both wizard and non-wizard [tables of contents](../configuration/properties/form-runner-toc.md) share a consistent visual hierarchy, including clearer subsection nesting and automatic hiding of blank-title sections.
- **Crisper help popovers and responsive layouts**: Help popovers feature refined borders and elevation, button bars adapt more cleanly on narrow viewports ([responsive design doc](../form-runner/feature/responsive-design.md)), dialogs and selection trays share consistent styling (including an outline button appearance and a refreshed Not Found page), and the legacy output theme has been removed.

![Refreshed inline control alerts in the 2026.1 theme](images/2026.1/alerts-error-summary.webp)

![Orbeon Forms 2026.1 dark mode](images/2026.1/theme-2026-dark.webp)

#### Theme architecture, named themes, and Theme Editor

Building on the CSS variable foundation introduced in 2025.1, Orbeon Forms 2026.1 introduces a full theme system:

- **Built-in and custom named themes**: Choose between the built-in `2026` and `2025` themes or define your own named themes that inherit from a base theme and override `default`, `dark`, and `print` CSS variable values via properties — assignable globally, per app/form, or per property profile ([themes doc](../form-runner/styling/themes.md)).
- **Expanded design tokens**: Main and detailed CSS variables cover colors, typography, borders, radii, padding, and spacing so custom themes can be built cleanly without fragile CSS overrides ([CSS variables doc](../form-runner/styling/css-variables.md)).
- **Visual Theme Editor**: Create, duplicate, rename, delete, and customize themes directly from the [Configuration page](../configuration/configuration-ui.md) (`/fr/orbeon/configuration` under **Appearance & Theme**) with an instant live preview in light and dark modes, palette pickers with variable inheritance ("Follows Accent"), one-click reset to inherited values, and PDF/CSS value validation warnings ([theme editor doc](../form-runner/styling/theme-editor.md)).

#### Dark mode everywhere and color scheme selector

- **Navigation bar color scheme selector**: End users can switch between light, dark, and system color schemes directly from the navigation bar ([doc](../form-runner/feature/dark-mode.md)).
- **Refined dark mode across Form Runner**: Improved contrast and styling across the Landing page, dialogs, datepicker, CodeMirror editors, and Formatted Text Area link dialogs ([doc](../form-runner/feature/dark-mode.md)).
- **Dark mode in Form Builder**: Full dark mode support while authoring forms, including canvas controls, dialogs, and buttons ([doc](../form-builder/form-editor.md#dark-mode-in-form-builder)).

![Form Builder in dark mode](images/2026.1/form-builder-dark.webp)

#### Redesigned Landing page

The Form Runner Landing page has been refreshed to serve as a modern hub for both form users and administrators ([doc](../form-runner/feature/landing-page.md)):

- **Modernized cards and icons**: Cleaner subgrid-aligned card layout, updated icons, aligned columns with sticky primary columns on form data cards, lazy-loaded Demos tab, and thumbnails (including a default thumbnail for Form Builder).
- **Unified Published & In-Progress forms cards**: Landing page forms cards can combine published and Form Builder in-progress forms with quick hover and footer actions and a `+ New Form` toolbar call to action.
- **Configurable Quick Links & Admin navbar menu**: Compact Quick Links cards and an Admin card/navbar menu (shown across pages when the user has admin rights) group administrative shortcuts (Forms Admin, Admin Console, Forms Analytics, Configuration), with searchable app and form dropdowns in Landing card configuration.
- **Sorting, in-place refresh, and direct `/new` links**: Sort form data cards directly, refresh cards in place without reloading the page, and configure quick links straight to `/new` pages.

![Redesigned Landing page](images/2026.1/landing-page.webp)

---

### A supercharged Form Builder

Orbeon Forms 2026.1 brings one of the largest usability upgrades to Form Builder yet, making it faster to build, navigate, inspect, and maintain complex forms.

#### Workspace, layout, and navigation

- **Quick-insert command palette & empty-cell `+` picker**: Press `⌘K`/`⌃K` or `⌘J`/`⌃J` to quickly search and insert any control type or jump directly to an existing control in the form, or click the `+` button inside an empty grid cell to insert a control right on the canvas ([doc](../form-builder/quick-control-search.md)).
- **Responsive and device preview in Test dialog**: Preview forms across configurable desktop, tablet, and mobile device presets (customizable via `oxf.fr.preview.devices`) with configured Form Runner buttons directly inside the Form Builder Test dialog ([doc](../form-builder/web-test.md)).
- **Top mini-toolbar for common settings**: Frequently used control and container settings are accessible directly from a compact toolbar at the top of Form Builder without opening a modal dialog ([doc](../form-builder/form-editor.md)).
- **Drag-and-drop for grids, sections, and grid rows**: Reorder grids, sections, and individual grid rows directly by dragging and dropping with refreshed drag handles, unified left row/cell icon bars positioned outside cells to match runtime widths, and visual source/target drop indicators, plus smooth expand/collapse animations for sections ([doc](../form-builder/form-editor.md#workspace-highlights-in-2026.1)).
- **Cell alignment & horizontal control labels**: Align cell content vertically (top/middle/bottom) and horizontally, and detach control labels into separate cells beside fields ([Container Settings doc](../form-builder/container-settings.md#cell-alignment-and-horizontal-control-labels), [Label position doc](../form-builder/control-settings.md#label-position)).
- **In-place form title editing**: Edit the form title directly on the Form Builder canvas without opening Form Settings ([doc](../form-builder/form-editor.md#workspace-highlights-in-2026.1)).
- **Outline view & single-section focus mode**: A collapsible outline panel on the right displays sections, nested subsections, section templates, and grids for rapid navigation and drag-and-drop reorganization in large forms ([Outline view doc](../form-builder/form-editor.md#outline-view)), and single-section focus lets you isolate one section on the canvas while editing ([Single-section focus doc](../form-builder/form-editor.md#single-section-focus)).
- **Reorganized Controls Toolbox & control switching**: A cleaner 10-group organization for the expanded control library ([doc](../form-builder/toolbox.md)), moving Actions and Services lists into dedicated dialogs, and switching a control to a compatible control type in place via a searchable dropdown in Control Settings ([doc](../form-builder/control-settings.md)).

![Form Builder workspace with top mini-toolbar, formula badges, and Outline view](images/2026.1/form-builder-workspace.webp)

#### Formulas, inspection, validation, and form quality

- **Formula syntax highlighting and formatting**: XPath formulas in Form Builder are syntax-highlighted and formatted with completion popups, with always-visible formula editors in the Control Settings Formulas tab ([doc](../form-builder/formulas.md)).
- **Clickable formula icon badges on controls**: Visual badges directly on form controls show at a glance when visibility, read-only, calculated, or validation formulas are configured — and clicking a badge opens Control Settings directly to the relevant tab and field ([doc](../form-builder/formulas.md)).
- **Clear Value When Hidden**: Configure individual controls, grids, sections, or entire forms in Form Builder to immediately clear values when they become hidden (non-relevant) ([Form Runner doc](../configuration/properties/form-runner-detail-page.md#clearing-values-of-hidden-controls), [XForms doc](../xforms/binds.md#handling-of-non-relevant-values)).
- **Non-persisted (transient) control values**: Exclude helper or intermediate calculated controls from saved XML data ([doc](../form-builder/control-settings.md)).
- **Controls Overview report**: Generate a structured overview of all fields in a form — names, labels, types, and hierarchy — useful for documentation, reviews, and PDF/Excel field mapping ([doc](../form-builder/controls-overview.md)).
- **Autosave, document status icons, and oversave protection**: Form Builder supports [autosave](../form-runner/persistence/autosave.md#form-builder-autosave), displays [document status icons](../form-builder/buttons-bar.md#document-status-icons-and-autosave) in the toolbar, and protects against redundant ["oversaves"](../form-builder/buttons-bar.md#oversave-protection) by comparing canonical form hashes so unchanged forms do not create unnecessary revisions.
- **Improved XML Schema dialog**: A redesigned dialog makes it easier to inspect attached XML Schemas and detect orphaned types when a schema is replaced or removed ([doc](../form-builder/xml-schema-support.md)).

![Improved XML Schema dialog](../form-builder/images/xml-schema-dialog.webp)

- **Form definition validation ("Check Form") and publish status tracking**:
  - Built-in structural and semantic form definition validation runs in Edit Source, via the [Check Form dialog](../form-builder/check-form.md), and at publish time — catching invalid IDs, binds, LHHA references, alert bounds, and static itemset resource errors before publishing.
  - When overwriting an existing published version in the [Publish dialog](../form-builder/publishing.md#data-compatibility-when-overwriting-an-existing-version), Form Builder compares the form's data structure and data types (including used section templates) against that version and checks the form's [Simple data migration](../form-runner/feature/simple-data-migration.md) setting to distinguish directly compatible changes, lossless Simple Data Migration (added or moved controls), data-losing removals or renames, disabled/unavailable Simple Data Migration, and incompatible structural or data type changes.
  - Form Builder Summary and the [Publish dialog](../form-builder/publishing.md) track canonical content hashes and section library provenance to distinguish **Modified**, **Diverged**, **Identical**, and **Updated section library** states, with clickable published version pills on Form Builder Summary ([doc](../form-builder/summary-page.md)).
- **Pull published forms back into Form Builder**: Pull any locally published form version (including unavailable versions, older versions, and attachments) back into Form Builder from the [Forms Admin page](../form-runner/feature/forms-admin-page.md#pulling-a-published-form-into-form-builder), [Form Builder Summary](../form-builder/summary-page.md#pulling-a-published-form), the New Form dialog (**Published Forms** switch), or the Form Builder editor (**Toolbox → Advanced → Pull Published Version…**), with section library pre-flight checks and a choice to create a new copy or overwrite an existing working copy ([doc](../form-builder/publishing.md#pulling-published-forms-back-into-form-builder)).
- **Authoring quality-of-life improvements**:
  - **Edit Choices grouping & dynamic choice sources**: Organize choices into one-level collapsible groups, configure static, dataset, repeated grid/section, or XPath choice sources directly in the [Choices Editor](../form-builder/itemset-editor.md), copy and paste choices to and from Excel, and open Edit Choices via keyboard shortcut.
  - **Visual PDF header/footer editor**: Design automatic PDF headers and footers visually in Form Builder and on the Configuration page instead of writing CSS `@page` rules by hand ([doc](../form-runner/feature/pdf-automatic-header-footer.md#visual-pdf-header-and-footer-editor)).
  - Improved UI for creating and editing [section libraries](../form-builder/section-templates.md), refreshed New Form template cards, and faster lazy-mounted Control Settings and Form Settings dialog tabs.
  - Section template names shown on hover, shorter and filtered PDF field names in Control Settings, [configurable required form title/description](../configuration/properties/form-builder.md#form-title-and-description-requirements), [customizable New Form wizard steps](../configuration/properties/form-builder.md#pages-in-the-new-form-wizard), improved CodeMirror search UX, and `Esc` to close Form Settings and Form Preview dialogs.

![Controls Overview report](../form-builder/images/fb-controls-overview.webp)

#### Visual actions, processes, buttons, and services

- **Visual Action Editor**: Author rich Action Syntax logic through a graphical interface with Visual/Code tabs, searchable categorized step pickers, drag-and-drop steps, multiple triggers/controls/events/modes, and secret pickers instead of hand-editing XML ([doc](../form-builder/actions.md)).
- **Form Builder Process Editor & Buttons Editor**: Configure form-specific Form Runner processes and Detail page buttons visually in Form Builder (and in the Configuration page) with categorized searchable pickers and secret support for `send()` headers ([Process Editor doc](../form-builder/process-editor.md), [Buttons Editor doc](../form-builder/buttons-editor.md)).

![Form Builder Process Editor](../form-builder/images/fb-process-editor.webp)

![Form Builder Visual Action Editor](../form-builder/images/fb-action-editor.webp)

- **HTTP Service Editor enhancements**: Configure custom HTTP headers directly in the UI, select encrypted secrets with the built-in Secret picker, test services with `echo:` URLs, and view formatted JSON responses in a dedicated JSON Response Body tab ([doc](../form-builder/http-services.md)).

![HTTP Service Editor](../form-builder/images/fb-http-service-editor.webp)

- **More capable actions**:
  - Run actions without calling an HTTP or database service ([doc](../form-builder/actions.md)).
  - Reuse a single service definition across multiple actions ([doc](../form-builder/actions.md)).
  - Add, remove, or set iterations of a repeated grid or section from actions ([doc](../form-builder/actions-syntax.md)).
  - [`control-setvalue`](../form-runner/advanced/buttons-and-processes/actions-form-runner-control-setvalue.md) action supports targeting controls inside named [section templates](../form-builder/section-templates.md).
  - Support `upload-done` event and sending Base64 attachment content and metadata to services in Action Syntax ([doc](../form-builder/actions-syntax.md)).
  - Value dependencies across [section templates](../form-builder/section-templates.md).

---

### AI-ready authoring and form filling: MCP and AI Assistants

Orbeon Forms 2026.1 PE brings first-class AI integration across both form authoring and form filling, through **Model Context Protocol (MCP)** servers, browser **WebMCP**, and built-in in-page **AI Assistant** chat drawers.

#### Form Builder MCP Server and WebMCP

Connect external AI agents (such as Claude Code, Codex CLI, GitHub Copilot CLI, or Antigravity) or browser-based tools directly to Form Builder ([doc](../form-builder/mcp.md)):

- **Full form lifecycle**: Create new forms, open existing forms, search in-progress forms, save, close, and publish forms with version control.
- **Structure, controls, and settings**: Insert and move sections (including nested sections), grids, and controls; inspect and update control settings (including Clear Value When Hidden), container settings, choices, validations, and multi-language labels.
- **PDF templates, thumbnails, and attachments**: Attach PDF templates and map PDF fields to form controls, attach or remove form thumbnails, and attach files to controls.
- **Permissions-aware**: Respects `form-builder-permissions.xml` so AI clients only access and modify forms the authenticated user is authorized to manage.

#### Form Runner MCP Server (`/fr/mcp/runner`) and WebMCP

A standalone **Form Runner MCP server** endpoint lets AI agents and automated workflows interact with deployed forms with the same rules and constraints as human end users ([doc](../form-runner/mcp.md)):

- **Published form discovery and data management**: List available published forms, search and delete form data, and batch-import records.
- **Interactive form sessions**: Open new or existing form data sessions, read and update control values, insert/remove/reorder repeat iterations, upload and download attachments, validate data, save, and render output formats such as PDF.
- **Strict end-user parity**: Enforces live form visibility, read-only rules, itemsets, repeat constraints, and enabled buttons so AI agents cannot bypass form logic or permissions.

#### Built-in in-page AI Assistant drawers

- **Form Builder AI Assistant**: A dockable chat drawer right inside Form Builder lets form authors describe changes in natural language and watch the open form update live via WebMCP ([doc](../form-builder/ai-assistant.md)).
- **Form Runner AI Assistant**: An optional in-page assistant drawer in Form Runner helps end users inspect, navigate, and fill out live forms via WebMCP ([doc](../form-runner/feature/ai-assistant.md)).
- **Hardened server-side AI proxy**: Both assistants run through a shared, rate-limited server-side AI proxy with encrypted provider credentials managed from the [Configuration page](../configuration/configuration-ui.md).

![Form Runner AI Assistant filling out a live form](../form-runner/images/fr-ai-assistant.webp)

![Form Builder AI Assistant adding a control to a form](../form-builder/images/fb-ai-assistant.webp)

---

### A major expansion of form controls

Orbeon Forms 2026.1 adds over twenty-five new and significantly upgraded form controls, giving form authors modern input patterns out of the box without custom XBL or JavaScript.

#### Text, structured, and formatted input

- **[Markdown Text Area (`fr:markdown`)](../form-runner/component/markdown.md)**: Write/Preview tabs (with an option to default to Preview), auto-growing editor, smart URL pasting, automatic list continuation on Enter, and undo support.
- **[Masked Input (`fr:masked-input`)](../form-runner/component/masked-input.md)**: Enforce structured input patterns (account numbers, license plates, custom codes) as the user types.
- **[Segmented Code Input (`fr:code-input`)](../form-runner/component/code-input.md)**: Individual character boxes with optional mask support, ideal for verification codes, PINs, and OTPs.
- **[Tags Input (`fr:tags-input`)](../form-runner/component/tags-input.md)**: Enter and manage multiple short tags or keywords as removable chips.
- **[Web Address (URL)](../form-runner/component/url.md) & [Hyperlink](../form-runner/component/hyperlink.md)**: Validated URL input and clickable hyperlink output controls.
- **[Content Filter / Checker](../form-runner/component/content-filter.md)**: Detect or filter unwanted content in text fields and text areas.
- **[Clipboard Copy](../form-runner/component/clipboard-copy.md)**: One-click copy-to-clipboard appearance on inputs, text areas, and calculated values.

![Markdown Text Area, Masked Input, Web Address (URL), Tags, and Segmented Code Input controls](images/2026.1/controls-text-new.webp)

#### Numeric, quantity, and international inputs

- **[Quantity (`fr:quantity`)](../form-runner/component/quantity.md)**: Numeric input paired with a selectable unit of measure and optional live unit conversion.
- **[Numeric Stepper (`fr:number-stepper`)](../form-runner/component/number-stepper.md)**: Increment and decrement numeric values with `−`/`+` buttons.
- **[Percentage (`fr:percentage`)](../form-runner/component/percentage.md)**: Dedicated percentage input with formatting and validation.
- **[Range Slider (`fr:range`)](../form-runner/component/range.md)**: Visual numeric range slider.

![Numeric Stepper, Percentage, Quantity, and Range Slider controls](images/2026.1/controls-number.webp)

- **[International Phone Number (`fr:phone`)](../form-runner/component/phone.md)**: Generic international phone number control with country codes and validation.
- **[Country (`fr:country`)](../form-runner/component/country.md)**: Built-in localized country selector.
- **[IBAN (`fr:iban`)](../form-runner/component/iban.md)**: International Bank Account Number input with check-digit validation.

![International Phone Number, Country, and IBAN controls](images/2026.1/controls-international.webp)

#### Selection, choice, boolean, color, and rating

- **[Choice Cards](../form-runner/component/choice-cards.md) & [Segmented Buttons](../form-runner/component/segmented-buttons.md)**: Rich visual single- and multi-select controls (vertical or horizontal) for clearer, more engaging choices.
- **Horizontal Radio Buttons & Checkboxes**: Built-in horizontal layout appearance (`xxf:horizontal`) for radio buttons, checkboxes, Choice Cards, and open-selection controls ([doc](../form-builder/control-settings.md#horizontal-layout-for-selection-controls)).
- **[Checkboxes with "Other" (`fr:open-select`)](../form-runner/component/open-select1.md#checkboxes-with-other-fr-open-select)**: Multiple-choice checkboxes paired with custom "Other" entries.

![Horizontal Radio Buttons, Segmented Buttons, and Single Choice Cards](images/2026.1/controls-single-selection.webp)

![Horizontal Checkboxes, Multiple Choice Cards, and Checkboxes with Other](images/2026.1/controls-multiple-selection.webp)

- **[Rationalized Searchable Dropdowns, Open Selection & Existing-Value Suggestions](../form-runner/component/static-dynamic-dropdown.md#suggest-values-from-existing-records)**: Unified native searchable popovers replacing Select2 for single and multiple selection (including compact and dynamic multiselect), free-text open selection with automatic suggestions from existing saved records, one-level choice grouping, and dynamic choice sources bound to datasets, repeated grids/sections, or XPath expressions.
- **[Dropdown with "Other"](../form-runner/component/open-select1.md)**: Defaults cleanly to "Please select" and reveals the custom text input only when "Other" is chosen.

![Dynamic Multiselect and dropdown controls](images/2026.1/controls-dropdowns.webp)

- **[Toggle Switch (`fr:switch-input`)](../form-runner/component/switch-input.md)**: Modern on/off switch alternative to a single checkbox.
- **[Color Selector (`fr:color`)](../form-runner/component/color.md)**: Native-friendly color picker with a unified color palette shared with Image Annotation and Formatted Text Area.
- **[Star Rating (`fr:rating`)](../form-runner/component/rating.md)**: Interactive star rating control.
- **[Scale (`fr:scale`)](../form-runner/component/scale.md)**: Numbered Likert/opinion scale control with customizable endpoints.

![Toggle Switch, Color Selector, Star Rating, and Linear Scale controls](images/2026.1/controls-boolean-rating-color.webp)

#### Date and time

- **[Date Range (`fr:date-range`)](../form-runner/component/date-range.md)**: Select a start and end date as a single coordinated control.
- **[Partial / Approximate Date (`fr:partial-date`)](../form-runner/component/partial-date.md)**: Capture incomplete or approximate dates (year only, year and month, or full date) with optional qualifiers and intervals.
- **[Year and Month/Year](../form-runner/component/year-and-month-year.md)**: Purpose-built controls for capturing partial dates such as graduation year or card expiration.
- **[Duration (`fr:duration`)](../form-runner/component/duration.md)**: Structured input for ISO 8601 time durations.
- **Consistent Date and Time readonly formatting & Timestamp**: Format `fr:datetime` consistently in readonly modes using the configured date and time formats ([Date and Time doc](../form-runner/component/date-and-time.md)), and display browser-timezone instants with [Timestamp](../form-runner/component/timestamp.md).

![Date formats, Month/Year, Year, Date Range, and Duration controls](images/2026.1/controls-date-time.webp)

#### Signatures and agreements

- **[Typed Signature (`fr:typed-signature`)](../form-runner/component/typed-signature.md) (PE) & [Agreement Checkbox (`fr:agreement-checkbox`)](../form-runner/component/agreement-checkbox.md)**: Lightweight signature and consent controls complementing the existing [Handwritten Signature](../form-runner/component/handwritten-signature.md) (PE) component.

![Typed Signature, Agreement Checkbox, and Handwritten Signature controls](images/2026.1/controls-signatures.webp)

#### Media, attachments, and machine-readable codes

- **[Multiple Image Attachment, Lightbox & Summary thumbnails](../form-runner/component/image-attachment.md)**: Upload, preview, and manage multiple images in a grid or carousel layout, configure display sizes for single Image Attachment and static Image controls, inspect images full-size in a lightbox, and show thumbnails on the Summary page.
- **[Rebuilt Image Annotation (`fr:wpaint`)](../form-runner/component/image-annotation.md)**: Rebuilt from the ground up on native HTML5 Canvas (replacing legacy `wPaint` and jQuery UI) with a docked top toolbar, Pen, Highlighter, Arrow, Line, Rectangle, Ellipse, inline Text, Eraser, Stroke/Fill color pickers with custom color wheel, Undo/Redo, Clear, dark mode support, and an integrated attachment footer.
- **[Smoother attachment uploads](../form-runner/component/attachment.md)**: Click anywhere on the drop area to open the file picker, display live available upload size via dynamic [automatic hints](../form-builder/control-settings.md#automatic-hints), an optional [navbar attachment quota indicator](../form-runner/feature/navbar.md#attachment-quota-indicator), and [attachment quota XPath functions](../xforms/xpath/extension-form-runner.md#attachment-quota-functions) / [`xxf:format-bytes()`](../xforms/xpath/extension-core.md#xxfformat-bytes), clearer upload-in-progress feedback, and inline feedback on rejected files.

![Multiple Image Attachments (grid and carousel)](images/2026.1/controls-images.webp)

![Image Attachment lightbox viewer](images/2026.1/controls-image-lightbox.webp)

<figure><img src="../form-runner/images/control-image-annotation-2026-dark.webp" alt="Rebuilt Image Annotation component in dark mode" width="559"></figure>

- **[Audio](../form-runner/component/audio.md) & [Audio Attachment](../form-runner/component/audio-attachment.md)**: Embed static audio or upload and play back audio recordings directly inside a form.

![Static Audio and Audio Attachment controls](images/2026.1/controls-audio-video.webp)

- **[QR Code (`fr:qr-code`)](../form-runner/component/qr-code.md) & [Barcode (`fr:barcode`)](../form-runner/component/barcode.md)**: Output controls that dynamically render scannable QR codes and barcodes from form data, alongside the clickable **[Hyperlink](../form-runner/component/hyperlink.md)** output control.

![Hyperlink, QR Code, and Barcode output controls](images/2026.1/controls-utility.webp)

#### Control upgrades

- **[Formatted Text Area](../form-runner/component/rich-text-editor.md)**: Switched to license-friendly HugeRTE, full UI localization matching the form language, incremental mode support, dark mode link dialog, and clean wrapping in readonly mode.
- **[Autosize Text Area (`fr:autosize-textarea`)](../form-runner/component/autosize-textarea.md)**: Uses native CSS `field-sizing: content` for smoother, dependency-free auto-growing text areas.
- **[Captcha components](../form-runner/component/captcha.md)**: Updated `fr:*` component QNames, automatic verification, and credential configuration through the Configuration page.
- **Built-in defaults & full localization**: [US SSN](../form-runner/component/us-ssn.md) controls enable field-level encryption at rest by default, [Timestamp](../form-runner/component/timestamp.md) supports `field-width`, and all XBL components are fully localized across all supported Form Runner and Form Builder languages.

---

### A richer Form Runner experience

#### Detail page

- **Previous/Next navigation through Summary search results**: When opening a record from the Summary page, navigate directly to the previous or next matching record from the Detail page navbar — and return to the Summary page with your search criteria and page preserved ([doc](../form-runner/feature/navbar.md#search-navigation)).

![Detail page search navigation](../form-runner/images/navbar-search-navigation.webp)

- **Drag-and-drop row reordering in repeated grids**: Reorder rows in repeated grids intuitively by dragging and dropping with a clear horizontal drop target indicator ([doc](../form-builder/repeated-grids.md)).

![Repeated grid with drag-and-drop row handles](images/2026.1/repeated-grid-dnd.webp)

- **Clear Value When Hidden**: Immediately clear the values of hidden (non-relevant) controls, configurable via `oxf.fr.detail.nonrelevant.*.*`, Form/Section/Grid/Control Settings in Form Builder, and the XForms `xxf:nonrelevant` MIP ([Form Runner doc](../configuration/properties/form-runner-detail-page.md#clearing-values-of-hidden-controls), [XForms doc](../xforms/binds.md#handling-of-non-relevant-values)).
- **Better feedback and layout options**:
  - Optionally display the form thumbnail in [Summary](../configuration/properties/form-runner-summary-page.md#form-thumbnail) and [Detail](../configuration/properties/form-runner-detail-page.md#form-thumbnail) page headers (thumbnail uploaded in [Form Settings](../form-builder/form-settings.md)).
  - Horizontal control labels aligned beside fields and vertical/horizontal cell alignment ([Container Settings doc](../form-builder/container-settings.md)).
  - Ephemeral messages stay visible even when scrolled away from the bottom of the page ([doc](../form-runner/feature/ephemeral-messages.md)).
  - The unsaved-changes status icon updates immediately on non-incremental field edits.
  - Configure `initial-focus` directly in Form Builder ([Control Settings doc](../form-builder/control-settings.md)).

#### Summary and Forms pages

- **Dynamic Summary page (`xxf:dynamic`)**: The [Summary page](../form-runner/feature/summary-page.md) now uses dynamic rendering so richer controls — including image thumbnails and dataset-, repeat-, XPath-, and open-selection controls — display and filter cleanly in summary columns.
- **Configurable Summary column order**: Specify the exact display order of Summary page columns ([Summary Page settings doc](../form-builder/form-settings/summary-page.md#form-field-column-order)), with locked column widths that stay steady across pagination on Summary, [Published Forms](../form-runner/feature/published-forms-page.md), and [Forms Admin](../form-runner/feature/forms-admin-page.md) tables.
- **Role-based metadata columns**: Show or hide Summary page metadata columns based on user roles ([Summary Page settings doc](../form-builder/form-settings/summary-page.md)).
- **Faster search and cleaner URLs**: Press `/` on the Summary page to jump straight to the search field ([doc](../form-runner/feature/keyboard-shortcuts.md)), use autocomplete for Application and Form Name on the Forms and Admin pages, and enjoy cleaner URLs without redundant `?form-version=` parameters.

![Summary page with image attachment thumbnails](images/2026.1/summary-page-thumbnails.webp)

#### Wizard, Confirmation page, Revision History, and demo forms

- **[Wizard](../form-runner/feature/wizard-view.md)**: Option to hide the table of contents completely, automatically mark visited sections with no required fields as completed, and control whether `fr-wizard-page` updates in the URL.
- **[Confirmation page](../form-runner/feature/confirmation-page.md) & [singleton forms](../form-runner/advanced/singleton-form.md)**: Choose which PDF template to download on the Confirmation page, and optionally display a message when data already exists for a singleton form.
- **[Revision History](../form-runner/feature/revision-history.md)**: Track workflow stage changes, support section templates in Revision History ([API doc](../form-runner/api/persistence/revision-history.md)), and disable version history on a per-app or per-form basis (PE).
- **[Refreshed multilingual demo forms](../form-runner/feature/demo-forms.md)**: Demo forms are organized in dedicated `orbeon-demos` and `orbeon-features` apps with cohesive vector thumbnails, expanded sample datasets, full French localization across all demo forms and the global library, six new real-life vertical demo forms, and six new interactive feature-showcase forms.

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

- **[Forms Analytics Console](../form-runner/feature/forms-analytics.md) (`/fr/analytics`)**: Runtime insight into how forms are used across your deployment — tracking active form sessions, opened sessions over time, submissions, errors, abandonment, users, timings, and compiled form definitions in memory, with searchable app and form filters.
- **[Form Data Analytics page](../form-runner/feature/form-data-analytics.md) (`/fr/<app>/<form>/analytics`)**: Per-form analytics over submitted records showing submitted data counts, indexed fields, average field fill rates, latest activity, and interactive breakdowns (charts and min/avg/median/max/sum/date-range statistics) across Yes/No, single and multiple choice, numeric, date/time, and text fields.

![Forms Analytics console](images/2026.1/forms-analytics.webp)

![Form Data Analytics console](images/2026.1/form-data-analytics.webp)

#### Configuration page (`/fr/orbeon/configuration`)

A dedicated web **[Configuration page](../configuration/configuration-ui.md)** lets administrators view and manage Orbeon Forms configuration properties directly in the browser instead of manually editing `properties-local.xml`:

- **Organized categories and visual editors**: 3-pane Standard Settings with override scopes (Global, App, Form, and Profile-only overrides), including **Appearance & Theme** with the built-in **[Theme Editor](../form-runner/styling/theme-editor.md)**, a promoted **[Permissions Editor](../configuration/configuration-ui.md#permissions-editor)**, a visual **[PDF Header/Footer Editor](../form-runner/feature/pdf-automatic-header-footer.md#visual-pdf-header-and-footer-editor)**, **[Buttons Editor](../form-builder/buttons-editor.md)**, **[Process Editor](../form-builder/process-editor.md)**, **Caches**, **S3 Storage**, **Captcha**, **Email**, **AI Assistant** (PE), and **MCP** (PE).
- **Encrypted secrets and root key rotation**: Dedicated **Encryption & Secrets** management and write-only secret dialogs to manage field-level encryption (PE) and access token passwords, S3, Captcha, Email, AI Assistant (PE), and MCP (PE) credentials, and user-defined integration secrets (`fr:secret()`), encrypted at rest with a root key (`oxf.crypto.root.key`) and zero-downtime root key rotation ([doc](../configuration/advanced/secrets.md)).

![Configuration page](images/2026.1/configuration-ui.webp)

#### Access control, logging, and configuration reuse

- **Orthogonal per-page admin access control**: Built-in administrative pages (`/fr/admin`, `/fr/orbeon/configuration`, `/fr/console`, `/fr/analytics`, and `/fr/<app>/<form>/analytics`) are denied by default and governed by independent per-page role properties (`oxf.fr.configuration.roles` *(boot-only)*, `oxf.fr.console.roles`, `oxf.fr.forms-admin.roles`, and `oxf.fr.analytics.roles.*.*`) ([doc](../form-runner/access-control/pages.md)).
- **Contextual logging (SLF4J MDC)**: Orbeon Forms automatically populates SLF4J MDC / Log4j 2 Thread Context (`orbeon.*` keys) with request, XForms session, and Form Runner application/form/version/mode/document metadata — including across `/xforms-server` Ajax updates and asynchronous service submissions — with opt-in `oxf.logging.context.sensitive` for session ID and username ([doc](../installation/logging.md#logging-request-and-form-runner-context)).
- **Property profiles**: Define reusable named property profiles and apply them across forms and environments to eliminate repetitive XML configuration ([doc](../configuration/properties/property-profiles.md)).
- **XBL resource overrides & favicon**: [Override resources defined inside XBL components](../configuration/properties/form-runner.md#resources-for-xbl-components) and customize the application [favicon](../configuration/properties/form-runner.md#favicon) with `oxf.fr.favicon.uri.*.*`.

---

### Documents, exports, email, S3, and processes

#### PDF and PDF/A

- **Native CSS variables in PDF generation**: Upgraded OpenHTMLtoPDF with native CSS variable support, replacing static CSS preprocessing approximation ([doc](../form-runner/feature/pdf-automatic.md#styling-with-css-variables)).
- **Visual PDF header/footer editor**: Configure automatic PDF headers and footers visually in Form Builder and on the Configuration page instead of hand-writing CSS `@page` rules ([doc](../form-runner/feature/pdf-automatic-header-footer.md#visual-pdf-header-and-footer-editor)).
- **Stronger PDF/A conformance**: CMYK, 16-bit, and ICC-profiled images, `U+FEFF` characters, non-Gregorian server locales, long documents in PDF/A-1a and 1b, alert icons in PDF/A-2a and 3a, color profiles, and transparency are handled cleanly for PDF/A validation, and automatic PDFs no longer contain an empty interactive AcroForm ([doc](../form-runner/feature/pdf-automatic.md#pdf-a-conformance)).
- **Faster PDF generation & multiple PDF attachments**: Improved [PDF generation performance](../form-runner/feature/pdf-automatic.md#performance) and support for sending [multiple PDFs in a single `email()` action](../form-runner/advanced/buttons-and-processes/actions-form-runner-email.md#multiple-pdf-attachments).

#### Excel and data export/import

- **Faster, cleaner exports**: Significantly faster [Excel export with data](../form-runner/feature/excel-xml-export.md), column ordering matching the Summary page, `POST`-based exports to avoid URL length limits, and meaningful ZIP export filenames.
- **Detailed Excel import validation errors**: Report granular validation error details when [importing Excel data](../form-runner/feature/excel-xml-import.md).

#### Amazon S3, email, and processes

- **Amazon S3 integration**: New [`send-s3()`](../form-runner/advanced/buttons-and-processes/actions-form-runner-send-s3.md) process action to store form data directly in S3, S3 storage configuration and encrypted credentials in the Configuration page, a [migration tool](../form-runner/persistence/db-to-s3-attachment-migration.md) to move attachments from a relational database to S3, and support for non-standard regions and path-style access ([doc](../form-runner/feature/s3.md)).
- **Email reliability**: Configurable SMTP `HELO`/`EHLO` name and timeouts, SMTP with TLS or SSL without credentials ([doc](../configuration/properties/form-runner-email.md)), Configuration page credential management, and user notification when sending an email fails.
- **Processes & diagnostics**: New [`log()`](../form-runner/advanced/buttons-and-processes/actions-form-runner-log.md) process action, clarified [`success`/`failure` flow-control semantics](../form-runner/advanced/buttons-and-processes/actions-core.md), secret support for [`send()`](../form-runner/advanced/buttons-and-processes/actions-form-runner-send.md) headers, and richer contextual error reporting for process failures.

---

### Security, APIs, offline, accessibility, and platform modernization

#### Security hardening

- **Orthogonal per-page admin access control**: Administrative pages are denied by default and protected by independent per-page role properties, with boot-only `oxf.fr.configuration.roles` preventing privilege escalation or accidental lockout ([doc](../form-runner/access-control/pages.md)).
- **Encrypted configuration secrets and scoped `fr:secret()` access**: Store operational keys (`oxf.fr.field-encryption.password`, `oxf.fr.access-token.password`), built-in service credentials (S3, Captcha, Email, AI Assistant, MCP), and form integration secrets encrypted in the database (`PBKDF2WithHmacSHA256` and policy-bound `AES-256-GCM`), with boot secret import, container `*_FILE` secret-mount support, zero-downtime root key rotation, Secret pickers in Form Builder editors, and fine-grained `Disabled` / `HTTP Services only` (default, with allowed URL prefixes) / `Form XPath` access policies ([doc](../configuration/advanced/secrets.md)).
- **FIPS 140-3 compliance and attachment re-encryption**: Standard JCA cryptography (`PBKDF2WithHmacSHA256` + `AES-256-GCM`), `BCFIPS` approved-only mode compatibility, `SHA256withRSA` PE license verification, in-place re-encryption of both XML fields and binary attachments, and omission of plaintext hashes for encrypted attachments ([doc](../configuration/advanced/fips.md)).
- **Restricted XPath functions in user forms**: User-authored formulas now run with a restricted allow-list of XPath functions by default, blocking potentially dangerous or internal functions unless explicitly re-allowed ([doc](../configuration/properties/form-runner-allowed-functions.md)).
- **Restricted internal service calls in user forms**: User forms (HTTP services, dynamic dropdowns, external instances, restricted process `send()` actions, and the Form Builder HTTP Service Test button) are now restricted by a boot-only allowlist of internal service paths, blocking direct persistence providers, internal admin/management services, non-HTTP URI schemes (`oxf:`, `file:`), and spoofed `Orbeon-*` headers ([doc](../configuration/properties/form-runner-allowed-internal-paths.md)).
- **External HTTP service URL allowlist and SSRF protection**: External `http://` and `https://` calls from user forms (HTTP services, dynamic dropdowns, external instances, restricted process `send()` actions, HTTP redirects, and the Form Builder HTTP Service Test button) are now denied by default and governed by a per-application/form URL allowlist (`oxf.fr.service.http.allowed-urls.*.*`, configurable in the Configuration page or `properties-local.xml`), with design-time validation in Form Builder and Check Form, plus boot-only SSRF protection blocking loopback, link-local / cloud metadata, and private IP addresses and DNS resolutions by default (`oxf.fr.service.http.allow-private-ips.*.*`) ([doc](../configuration/properties/form-runner-allowed-external-urls.md)).
- **Database services access control**: Database services are now disabled by default and require administrators to explicitly enable them and allowlist JNDI datasources per application/form (`oxf.fr.service.database.enable.*.*` and `oxf.fr.service.database.datasources.*.*`), enforced both at runtime and in Form Builder's adaptive Datasource selector and Check Form validator ([doc](../form-builder/database-services.md#configuration-and-security)).
- **Safer uploads and emails**: File extension is the source of truth for attachment validation, HTML email templates escape non-HTML values, attachment URLs are strictly validated, and header line breaks are normalized.
- **Request, session, and deployment hardening**: [Configurable Ajax request body size limit](../configuration/properties/xforms.md#maximum-request-size), early rejection of requests for unknown modes ([doc](../configuration/advanced/security.md#request-and-session-hardening)), Form Builder `/new` and Publish API permission checks, [`list` permission enforcement](../form-runner/access-control/deployed-forms.md) for Detail navigation and Landing data cards, disabling the [`orbeon/configuration` Summary page](../form-runner/access-control/pages.md#configuration-page), [`Orbeon-Token` enforcement for `fr-keep-form-session`](../form-runner/api/other/run-form-background.md#session-handling), [absolute authorizer URLs](../xml-platform/controller/authorization-of-pages-and-services.md#authorization-service) and [Java embedding session isolation](../form-runner/link-embed/java-api.md#session-isolation-and-credential-headers), improved internal token management and sensitive property filtering, and a [dedicated PostgreSQL user in Docker images](../installation/docker.md#postgresql-users).

#### Developer APIs, XPath, and embedding

- **New and enhanced XPath functions**: `xxf:csv-to-xml()` and `xxf:xml-to-csv()` for working with CSV data ([doc](../xforms/xpath/extension-csv.md)), [`fr:process-dateTime()`](../xforms/xpath/extension-form-runner.md#frprocess-datetime), [`fr:secret()`](../xforms/xpath/extension-form-runner.md#frsecret), and non-atomizing `item()*` support for `xxf:is-blank()` and `xxf:non-blank()` ([doc](../xforms/xpath/extension-util.md)).
- **Client-side DOM lifecycle events**: New public `orbeon:event-queued`, `orbeon:updates-applied`, `orbeon:form-loaded`, and `orbeon:error` events ([doc](../xforms/client-side-javascript-api.md)).
- **Persistence & Search APIs**: Localized indexed value support (`<lang>` and `<lang>*</lang>`) in the Search API ([doc](../form-runner/api/persistence/search.md#language)), batched filtering by application/form pairs in the Form Metadata API ([doc](../form-runner/api/persistence/forms-metadata.md#filtering-by-application-and-form-pairs)), section template support in the Revision History API ([doc](../form-runner/api/persistence/revision-history.md)), and a new persistence API for distinct application/form/version values ([doc](../form-runner/api/persistence/README.md)).
- **Embedding & media types**: [Propagate request parameters to custom modes](../form-runner/feature/custom-modes.md#preserving-url-request-parameters), isolated Bootstrap JavaScript for embedded forms, Jakarta package support in the Liferay proxy portlet ([doc](../form-runner/link-embed/liferay-proxy-portlet.md)), and built-in GeoJSON (`application/geo+json`) media type support.
- **[XForms Inspector](../form-runner/component/xforms-inspector.md)**: Open and close with `Shift-F12` and remember the previously selected model and instance.

#### Offline forms

- **[Offline forms](../form-runner/link-embed/offline-embedding-api.md)**: 2026 theme and bundled form thumbnails in offline mode, client-side image transformations on upload, attachment downloads in new offline sessions, and `xxf:excluded-dates` support.

#### Accessibility

Orbeon Forms 2026.1 brings broad [accessibility improvements](../form-runner/feature/accessibility.md) across contrast, keyboard navigation, and assistive technology support:

- **WCAG AA color contrast**: The new `2026` theme meets WCAG AA contrast ratios in both light and dark modes, including ≥ 4.5:1 for text, labels, hints, placeholders, links, and button labels, and ≥ 3:1 for form control and button borders. The `2025` theme has also been updated for WCAG AA link and placeholder contrast.
- **Keyboard navigation and focus**: Added a **Skip to main content** link in the navigation bar ([doc](../form-runner/feature/navbar.md#skip-to-main-content-link)), unified and clearer focus rings across form controls and split buttons, arrow-key navigation in dropdown menus, and `oxf.xforms.a11y.focus-on-groups` defaulting to `false` so tabbing lands directly on interactive controls inside groups ([doc](../configuration/properties/xforms.md#focus-on-control-groups)).
- **Screen readers, landmarks, and ARIA**: Added a proper `<main>` landmark and semantic `<h2>`/`<h3>` section headings in Form Builder; screen reader announcements for inline and modal loading indicators, incomplete wizard sections, and section names alongside field labels; accessible names and labels for `xxf:dialog`, the navbar user menu, split-button carets, Formatted Text Area, form header thumbnails, and validation count badges/popovers; and cleaner ARIA attributes on checkbox groups, calculated values, and searchable dropdowns.

#### Platform modernization and performance

- **Modern runtime stack**: [Java 17 baseline with Java 25 support](../installation/README.md#java-versions), [Bootstrap 5.3 upgrade](../form-runner/styling/css.md#bootstrap), Apache HttpClient 5, Redisson 4.9.0 with Apache Fory (`ForyCodec`) for Redis replication ([doc](../installation/replication.md#redis-configuration)), Apache POI 6.0, MSV migrated to Scala, and removal of legacy YUI, Select2, `wPaint`/jQuery UI, Underscore.js, Silk and PixelMixer icons, and remaining direct jQuery usage.
- **Memory and performance**: Lazy tab-pane mounting in `fr:tabbable` (Configuration page, Form Settings, Control Settings, and Landing Demos tab), optimized Landing page loading and relational form/search queries, [automatic relational database transaction retries with exponential backoff](../form-runner/persistence/relational-db.md#concurrency-and-automatic-transaction-retries) replacing advisory locks, compact static analysis attribute storage reducing memory footprint, faster reindexing when indexed controls haven't changed, improved `<p:choose>` pipeline caching, faster `HistoryDiff` loading, primary keys on all SQL DDL tables, and externalized [Infinispan 16.2 configuration](../installation/caches.md) with a separate static-state store, passivated state cleanup on session destroy, and tuned cache limits.

---

## Compatibility and upgrade notes

### Relational database upgrade

Between [Orbeon Forms 2025.1](orbeon-forms-2025.1.md) and 2026.1, you need to upgrade the database schema. For details, see [Relational database schema](../form-runner/persistence/relational-db-schema.md).

In addition, for existing multilingual forms in Form Builder to show language-specific titles and descriptions on the Form Builder Summary page and in the New Form template picker, reindex Form Builder data (either via the [reindexing service](../form-runner/api/persistence/reindexing.md) for `orbeon/builder` version `1`, or via a full reindex).

### Allowed XPath functions in user forms

Orbeon Forms 2026.1 restricts by default which XPath functions can be called in expressions and formulas authored in user forms.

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

### Database services disabled by default and datasource allowlist

Orbeon Forms 2026.1 disables Form Runner database services by default and introduces a per-form datasource allowlist.

**Backward incompatibility:** Previously, any form could call `/fr/service/custom/orbeon/database` against any JNDI datasource configured in the application server. Starting with 2026.1:

* `oxf.fr.service.database.enable.*.*` defaults to `false`.
* `oxf.fr.service.database.datasources.*.*` defaults to an empty string (no datasources allowed).
* Direct external HTTP calls to `/fr/service/custom/orbeon/database` outside a Form Runner form are rejected (`403 Forbidden`).
* Built-in administrative forms (`orbeon/builder` and `orbeon/configuration`) remain explicitly disabled even if `*.*` is enabled.

If you have existing forms that use database services, they will fail at runtime until you explicitly enable database services and allowlist their datasources in `properties-local.xml` or in the Configuration page (**Security → Database Services**), either globally (`*.*`), per application (`<app>.*`), or per form (`<app>.<form>`):

```xml
<property
    as="xs:boolean"
    name="oxf.fr.service.database.enable.acme.*"
    value="true"/>
<property
    as="xs:string"
    name="oxf.fr.service.database.datasources.acme.*"
    value="hr crm"/>
```

To allow any valid JNDI datasource name for a given scope (restoring unrestricted datasource selection for that scope):

```xml
<property
    as="xs:boolean"
    name="oxf.fr.service.database.enable.acme.legacy-form"
    value="true"/>
<property
    as="xs:string"
    name="oxf.fr.service.database.datasources.acme.legacy-form"
    value="*"/>
```

In Form Builder, the Database Services tool and Datasource field now adapt automatically to the form's configured policy (hidden when disabled with no existing services, read-only when a single datasource is allowed, dropdown when multiple datasources are allowed, or text input when `*` is configured), and Check Form reports any database services or datasources not permitted for the form.

For full details, see [Form Builder database services — Configuration and security](../form-builder/database-services.md#configuration-and-security).

### Allowed internal service paths in user forms

Orbeon Forms 2026.1 restricts which internal Orbeon Forms service paths and URI schemes user forms can call via HTTP services, dynamic dropdowns, external `<xf:instance>` elements, form-defined process `send()` actions, and the Form Builder HTTP Service Test button.

**Backward incompatibility:**

* Only `http:` and `https:` URLs are allowed on restricted submissions and external instances (`oxf:` and `file:` URIs are now blocked).
* For internal URLs pointing back to Orbeon Forms, only `/fr/service/custom/**` (excluding `/fr/service/custom/orbeon/builder/**` and `/fr/service/custom/*/crud/**`) is allowed by default. Internal persistence providers (`/fr/service/s3/**`, `/fr/service/postgresql/**`, etc.), persistence proxy endpoints (`/fr/service/persistence/**`), and administrative services are denied by default.
* Custom `Orbeon-*` headers on internal calls from user forms (except `Orbeon-Form-Definition-Version`) are automatically stripped.

If an existing form legitimately calls an internal service such as the Search API (`/fr/service/persistence/search/<app>/<form>`), explicitly allow that path for that form in `properties-local.xml` (this property is boot-only):

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.service.allowed-internal-paths.acme.order"
    value="+/fr/service/persistence/search/acme/customers"/>
```

Built-in Form Runner features (including form persistence, *Suggest values from existing records*, and processes configured in `properties-local.xml`) are unaffected.

For full details, see [Allowed internal service paths](../configuration/properties/form-runner-allowed-internal-paths.md).

### Allowed external HTTP service URLs in user forms

Orbeon Forms 2026.1 denies external `http://` and `https://` service calls from user forms by default and introduces a per-application/form URL allowlist along with built-in Server-Side Request Forgery (SSRF) protection against non-public IP addresses.

**Backward incompatibility:** Previously, user forms could call arbitrary external `http://` and `https://` URLs via HTTP services, dynamic dropdowns, external `<xf:instance>` elements, or form-defined process `send()` actions. Starting with 2026.1:

* `oxf.fr.service.http.allowed-urls.*.*` defaults to an empty string (external URLs are denied by default, except for built-in rules for the `orbeon-features` sample forms).
* `oxf.fr.service.http.allow-private-ips.*.*` (boot-only) defaults to `false`, blocking outbound connections, DNS resolutions, and HTTP `30x` redirects from user forms to loopback (`localhost`, `127.0.0.0/8`, `::1`), link-local / cloud metadata (`169.254.0.0/16`, `fe80::/10`), private networks (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `fc00::/7`), Carrier-Grade NAT (`100.64.0.0/10`), and other non-public IP ranges.

If you have existing forms that call external HTTP or HTTPS endpoints, allowlist those URL prefixes or patterns in the Configuration page (**Authentication & Security → HTTP Services → Allowed External HTTP Service URLs**) or in `properties-local.xml`, globally (`*.*`), per application (`<app>.*`), or per form (`<app>.<form>`):

```xml
<property
    as="xs:string"
    name="oxf.fr.service.http.allowed-urls.acme.*"
    value="https://api.crm.acme.example/v2 https://*.partner.example"/>
```

To restore unrestricted access to public external `http://` and `https://` URLs for a legacy scope (while still keeping non-public IP addresses blocked):

```xml
<property
    as="xs:string"
    name="oxf.fr.service.http.allowed-urls.acme.legacy-form"
    value="*"/>
```

If an existing form calls an internal microservice hosted on a private network or `localhost`, also set the boot-only `oxf.fr.service.http.allow-private-ips.<app>.<form>` property to `true` in `properties-local.xml` alongside explicit URL prefixes:

```xml
<property
    as="xs:string"
    name="oxf.fr.service.http.allowed-urls.acme.order"
    value="https://erp.internal.acme.local:8443/api"/>
<property
    as="xs:boolean"
    name="oxf.fr.service.http.allow-private-ips.acme.order"
    value="true"/>
```

Internal Orbeon Forms service paths (such as `/fr/service/custom/**`), browser-side navigations (`navigate()`), and `send()` actions in processes defined in `properties-local.xml` are unaffected.

For full details, see [Allowed external HTTP service URLs](../configuration/properties/form-runner-allowed-external-urls.md).

### Environment variable XPath property deprecation

The [`oxf.xpath.environment-variable.enabled`](../configuration/properties/general.md#oxf.xpath.environment-variable.enabled) property is deprecated:

* In Form Runner user forms, `fn:environment-variable()` is disallowed by default via [Allowed XPath functions](../configuration/properties/form-runner-allowed-functions.md) and can now be selectively allowed per form using `+fn:environment-variable` in `oxf.fr.detail.formula.allowed-functions.<app>.<form>` without setting `oxf.xpath.environment-variable.enabled`. For API keys and credentials, prefer encrypted configuration secrets and [`fr:secret()`](../xforms/xpath/extension-form-runner.md#frsecret) (see [Encrypted configuration secrets and root key rotation](../configuration/advanced/secrets.md)).
* In `properties-local.xml` attribute value templates (where supported), XPL pipelines, XSLT stylesheets, and unrestricted standalone XForms, `environment-variable()` is now enabled by default unless `oxf.xpath.environment-variable.enabled` is explicitly set to `false`.
* Environment variables starting with `ORBEON_CRYPTO_` are always blocked in XPath.

### Wizard separate table of contents property deprecation

The `oxf.xforms.xbl.fr.wizard.separate-toc` property and `<wizard-separate-toc>` form metadata element are deprecated in favor of `oxf.xforms.xbl.fr.wizard.toc.position` and `<wizard-toc-position>`. Existing configurations using `separate-toc` continue to be supported.

### Logging HTTP headers property deprecation

The `oxf.log4j.thread-context.http-headers` property is deprecated in favor of [`oxf.logging.context.http-headers`](../installation/logging.md#logging-http-headers) alongside the new `oxf.logging.context.enable` and `oxf.logging.context.sensitive` properties. Existing configurations using `oxf.log4j.thread-context.http-headers` continue to be supported.

### Form Builder MCP properties deprecation and default token validity

With the addition of [Form Runner MCP](../form-runner/mcp.md), MCP configuration properties are reorganized under `oxf.fr.mcp.*` with shared token settings (`oxf.fr.mcp.token.password` and `oxf.fr.mcp.token.validity`) and per-server endpoint settings (`oxf.fr.mcp.builder.enable`, `oxf.fr.mcp.builder.token.enable`, `oxf.fr.mcp.runner.enable`, and `oxf.fr.mcp.runner.token.enable`):

* The [Form Builder MCP](../form-builder/mcp.md) properties introduced in [Orbeon Forms 2025.1.2](orbeon-forms-2025.1.2.md) (`oxf.fb.mcp.enable`, `oxf.fb.mcp.token.enable`, `oxf.fb.mcp.token.validity`, and `oxf.fb.mcp.token.password`) remain supported as deprecated aliases, and previously issued tokens remain valid until expiration.
* If both a deprecated `oxf.fb.mcp.*` property and its new `oxf.fr.mcp.*` counterpart are set, the `oxf.fr.mcp.*` property takes precedence.
* The default MCP token validity duration is shortened from 1 year (`525600` minutes) to 1 week (`10080` minutes). If you explicitly set `oxf.fb.mcp.token.validity` in `properties-local.xml` (and did not set `oxf.fr.mcp.token.validity`), your configured validity continues to apply.

### Authorizer URL must be absolute

In previous versions, the `authorizer` property of the `oxf:page-flow` processor accepted a relative or scheme-less path (such as `/orbeon-auth`), which was resolved against the incoming request host.

Starting with this release (and backported to [Orbeon Forms 2025.1.1 CE](orbeon-forms-2025.1.1-ce.md) and [Orbeon Forms 2024.1.6](orbeon-forms-2024.1.6.md)), `authorizer` strictly requires an absolute URL with a scheme (for example, `http://localhost:8080/orbeon-auth`).

**Backward incompatibility:** If your configuration sets `authorizer` to a relative or scheme-less path, Orbeon Forms logs an error and denies access with HTTP `403 Forbidden`. Update the property value to a full absolute URL before upgrading. See [Authorization service](../xml-platform/controller/authorization-of-pages-and-services.md#authorization-service).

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

U+FEFF characters (zero width no-break space, byte order mark) are now removed from the text of the PDF. See [Zero width no-break space characters](../form-runner/feature/pdf-automatic.md#zero-width-no-break-space-characters).

### Focus on control groups

The `oxf.xforms.a11y.focus-on-groups` property now defaults to `false` instead of `true`. When tabbing through a form, focus now moves directly to the first (or checked) radio button, first checkbox, or first focusable control inside a group, rather than stopping on the group container first.

To restore the previous behavior, set the property back to `true` in `properties-local.xml`:

```xml
<property
    as="xs:boolean"
    name="oxf.xforms.a11y.focus-on-groups"
    value="true"/>
```

For more details, see [Focus on control groups](../configuration/properties/xforms.md#focus-on-control-groups).

### CSS variables of the themes in the dark color scheme and in PDF files

The built-in themes now derive most of their colors from a few [main variables](../form-runner/styling/css-variables.md#main-variables), and declare each color which they derive again for the dark color scheme. So they have a dark value for almost all colors.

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
