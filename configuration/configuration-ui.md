# Configuration page

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

## Overview

The **Configuration page** (`/fr/orbeon/configuration/new`) lets administrators view and manage Orbeon Forms configuration properties directly in the browser without manually editing `properties-local.xml` or restarting the server.

Settings saved in the Configuration page are persisted in the database as a singleton form document (`orbeon/configuration`) and take effect dynamically.

![Orbeon Forms Configuration page](images/configuration-ui-overview.webp)

## Access control

Access to `/fr/orbeon/configuration` is **denied by default**. To grant access, configure the boot-only `oxf.fr.configuration.roles` property in `properties-local.xml` (for example, `orbeon-admin`). Because this property is boot-only, it cannot be changed from inside the Configuration page itself, preventing privilege escalation or accidental lockout.

For details, see [Access control for built-in and admin pages](../form-runner/access-control/pages.md).

## Layout and navigation

The Configuration page is organized into two top-level tabs:

* **Standard Settings**: A 3-pane workspace with:
  1. **Scopes** (left pane): Switch between **Global Settings** (`*.*`) and scoped overrides for an **Application**, **Application & Form**, or **Property Profile** (including **Profile-only** overrides that apply to all forms using a profile).
  2. **Categories** (middle pane): Browse organized setting groups covering the entire lifecycle of Orbeon Forms.
  3. **Settings** (right pane): Edit settings with specialized controls—including searchable dropdowns, XPath formula editors, boolean/formula toggles, byte-size/duration inputs, and built-in visual editors.
* **Custom Properties**: Add arbitrary `oxf.*` properties not covered by the standard categories, with validation preventing sensitive properties or secrets from being stored in plaintext.

A **Filter settings** bar at the top lets you search by setting name, description, or raw `oxf.*` property name across categories.

## Override scopes

Click **Add** next to **Scopes** to create an override scope at any of three levels:

* **Application**: Applies to all forms in an application (`<app>.*`).
* **Application & Form**: Applies to a specific form (`<app>.<form>`).
* **Profile**: Applies to all applications and forms when a named [property profile](properties/property-profiles.md) is active, or combine profiles with an application or form scope.

<figure><img src="images/configuration-ui-add-override.webp" alt="Add Override Scope dialog in Configuration page" width="491"></figure>

## Configuration categories and visual editors

Standard Settings are grouped into logical categories, several of which launch rich built-in visual editors:

| Category | What you configure |
| --- | --- |
| **General** | Default language, timezone, favicon, custom CSS/JS URIs, and system defaults. |
| **Caches** | Memory, disk store, pipeline, and XPath cache limits, with a direct link to the [Admin Console](../form-runner/feature/admin-console.md). |
| **Navigation Bar** | Logo, language selector, color scheme selector, and navbar links. |
| **Appearance & Theme** | Global and per-form [themes](../form-runner/styling/themes.md) plus the built-in visual [Theme Editor](../form-runner/styling/theme-editor.md). |
| **Detail Page** | Detail page behavior, **Buttons** (with the visual [Buttons Editor](../form-builder/buttons-editor.md)), **Wizard**, **Formulas**, **Lease**, **Attachments**, **Control Settings**, and **Captcha**. |
| **Landing, Summary, Admin & Import Pages** | Landing page cards (visual Landing Cards editor), Summary page columns and search, Admin Pages, and Import & Export settings. |
| **PDF Generation** | Automatic PDF options and the visual [PDF Header/Footer Editor](../form-runner/feature/pdf-automatic-header-footer.md#visual-pdf-header-and-footer-editor). |
| **Email** | SMTP host, ports, TLS/SSL, timeouts, and encrypted SMTP credentials. |
| **S3 Storage** | Named [S3 storage](../form-runner/feature/s3.md) configurations and encrypted access credentials. |
| **Form Builder** | Form Builder defaults, toolbox, New Form wizard steps, and Advanced tab items. |
| **AI Assistant** (PE) | Server-side [AI Assistant](../form-builder/ai-assistant.md) proxy endpoints, models, rate/token limits, and encrypted API keys. |
| **MCP** (PE) | [Form Builder MCP](../form-builder/mcp.md) and [Form Runner MCP](../form-runner/mcp.md) server enablement, shared token validity, and encrypted signing password. |
| **Input & Output Formats** | Date, time, number, and currency formatting defaults. |
| **Authentication & Security** | Permissions (visual [Permissions Editor](#permissions-editor)), remote servers (Visual/JSON editor), [database service](../form-builder/database-services.md#configuration-and-security) and [external HTTP service URL](properties/form-runner-allowed-external-urls.md) allowlists, and security settings. |
| **Encryption & Secrets** | Root key status and rotation, operational keys (`oxf.fr.field-encryption.password` (PE), `oxf.fr.access-token.password`), and user-defined [`fr:secret()`](advanced/secrets.md) credentials. |
| **Processes** | Global and scoped Form Runner processes using the visual [Process Editor](../form-builder/process-editor.md). |
| **Resources** | Localized UI text resource overrides. |

## Permissions Editor

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

Under **Authentication & Security → Form Runner Permissions**, the Configuration page embeds a visual **Permissions Editor** for managing property-level [deployed form permissions](../form-runner/access-control/deployed-forms.md#per-app-and-global-permissions) (`oxf.fr.permissions.*.*`) without hand-editing JSON in `properties-local.xml`:

![Permissions Editor in the Configuration page](images/configuration-ui-permissions-editor.webp)

* **Supported scopes**: Configure permissions at **Global Settings** (`oxf.fr.permissions.*.*`), **Application** (`oxf.fr.permissions.<app>.*`), or **Application & Form** (`oxf.fr.permissions.<app>.<form>`). The editor is not shown for property profile scopes, and `orbeon/builder` / `orbeon/configuration` cannot be overridden here (authoring permissions remain in `form-builder-permissions.xml`).
* **Override and inheritance preview**: When **Override** is unchecked, the editor displays a read-only preview of the effective inherited permissions (from application/global overrides or `properties-local.xml`). Checking **Override** initializes the scope from the inherited permissions so you can customize them; unchecking reverts to inheritance.
* **Synchronized Visual and JSON tabs**:
  * **Visual**: Toggle **Enable permissions** and configure **Create**, **Read**, **Update**, **Delete**, and **List** permissions across **Anyone**, **Require token**, **Any authenticated user**, **Owner**, **Group members**, and custom role rows, with automatic implication rules (for example, checking **Update** automatically implies **Read**) and inline validation for missing or duplicate role names.
  * **JSON**: Edit the underlying permissions JSON directly with syntax highlighting, **Format**, and **Copy** actions. JSON syntax, keys, operations, and role names are validated continuously before switching back to Visual mode.
* **Precedence**: Saved Configuration page permissions override `properties-local.xml` dynamically at runtime. As with `properties-local.xml`, form-level permissions defined inside a form definition in Form Builder still take precedence over property-level permissions.

## Encrypted secrets

Sensitive credentials—including S3 access keys, SMTP passwords, Captcha private keys, AI Assistant API keys, the MCP token password, and user-defined integration secrets—are managed through write-only secret dialogs under **Encryption & Secrets** and their respective service categories. Secrets are encrypted at rest with a root key (`oxf.crypto.root.key`) and never returned in plaintext to the browser.

For full details, see [Encrypted configuration secrets and root key rotation](advanced/secrets.md).

## Technical details

* **Precedence**: Properties saved in the Configuration page are merged through the [Property Provider API](../form-runner/api/other/property-provider.md). Boot-only and security-locked properties are always read exclusively from `properties-local.xml`—see [Properties that require `properties-local.xml`](properties/README.md#properties-that-require-properties-localxml) for the complete list.
* **Disabling the Theme Editor**: Set `oxf.fr.configuration.theme-editor.enable` to `false` in `properties-local.xml` if you want to hide the visual Theme Editor inside the Configuration page.
* **Summary page disabled**: The `orbeon/configuration` form is a singleton operational form; its Summary page is intentionally disabled.

## See also

* [Access control for built-in and admin pages](../form-runner/access-control/pages.md)
* [Encrypted configuration secrets and root key rotation](advanced/secrets.md)
* [Form Runner theme editor](../form-runner/styling/theme-editor.md)
* [Property profiles](properties/property-profiles.md)
* [Configuration properties](properties/README.md)
