# Access control for built-in and admin pages

## Introduction

In addition to your own [deployed forms](deployed-forms.md) and [Form Builder](editing-forms.md), Orbeon Forms provides built-in navigation, operational, and administrative pages:

* **Navigation and discovery pages**: the [Landing page](../feature/landing-page.md) (`/fr/`) and the [Published Forms page](../feature/published-forms-page.md) (`/fr/forms`).
* **Administrative and operational pages**: the [Forms Admin page](../feature/forms-admin-page.md) (`/fr/admin`), the **Configuration** page (`/fr/orbeon/configuration`), the **System Console** page (`/fr/console`), and the **Analytics** pages (`/fr/analytics` and `/fr/<app>/<form>/analytics`).

This page centralizes how access to each of these pages is controlled, how orthogonal role properties separate each administrative capability from form authoring, and how `app` and `form` filtering in `form-builder-permissions.xml` affects each page.

## Summary by page

Access control combines two complementary mechanisms:

1. **Authentication and URL path restrictions** enforced by your servlet container (`WEB-INF/web.xml`) or authenticating reverse proxy (see [Users and authentication](users.md)).
2. **Role-based and form-level authorization** enforced by Orbeon Forms using dedicated per-page role properties, `form-builder-permissions.xml`, and each form's permissions.

| Page | Path | Default access (unconfigured) | Who can access when configured | Honors `app` / `form` scope? |
| --- | --- | --- | --- | --- |
| **[Landing page](#landing-page)** | `/fr/` | Open (cards filtered per user) | Any user allowed by container / reverse proxy | Cards filter published forms by deployed-form permissions and authoring items by `form-builder-permissions.xml` |
| **[Published Forms](#published-forms-page)** | `/fr/forms` | Open (rows filtered per user) | Any user allowed by container / reverse proxy | Lists only forms allowed by [deployed-form permissions](deployed-forms.md) (`form-builder-permissions.xml` and admin role properties are ignored) |
| **[Forms Admin](#forms-admin-page)** | `/fr/admin` | Denied (`403`) | Roles in `oxf.fr.forms-admin.roles` (further filtered by `form-builder-permissions.xml` when `<role>` entries exist), or `form-builder-permissions.xml` alone when `oxf.fr.forms-admin.roles` is blank | **Yes** when `form-builder-permissions.xml` restricts `app`/`form` (global **Reindex** and **Reload Properties** require `*/*` Forms Admin scope) |
| **[Configuration](#configuration-page)** | `/fr/orbeon/configuration/*` | Denied (`403`) | Roles in `oxf.fr.configuration.roles` *(boot-only)* | **No** — strictly global (`form-builder-permissions.xml` is not used) |
| **[System Console](#system-console-page)** *(PE)* | `/fr/console` | Denied (`403`) | Roles in `oxf.fr.console.roles` | **No** — strictly global (`form-builder-permissions.xml` is not used) |
| **[Forms Analytics](#analytics-pages)** | `/fr/analytics` | Denied (`403`) | Roles in `oxf.fr.analytics.roles.*.*` | **Yes** via `oxf.fr.analytics.roles.<app>.<form>` (`form-builder-permissions.xml` is not used) |
| **[Form Data Analytics](#analytics-pages)** | `/fr/<app>/<form>/analytics` | Denied (`403`) | Roles whose `oxf.fr.analytics.roles.*.*` scope includes `<app>/<form>` | **Yes** — requires explicit or wildcard access to `<app>/<form>` in `oxf.fr.analytics.roles.*.*` |

For Form Builder itself (`/fr/orbeon/builder/*`) and for filling out or reviewing individual forms (`/fr/<app>/<form>/new`, `/edit`, `/view`, `/summary`), see [Access control for editing forms](editing-forms.md) and [Access control for deployed forms](deployed-forms.md).

---

## Administrative and authoring roles

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

Orbeon Forms uses **orthogonal, per-page role properties** so each administrative or operational capability is granted independently—without any umbrella "super-admin" role automatically exposing unrelated pages or submitted business data. If a user or team needs access to multiple pages, list their role in each corresponding property.

### Configuration Administrator (`oxf.fr.configuration.roles`)

Configuration Administrators manage installation-wide properties, themes, and encrypted operational secrets on `/fr/orbeon/configuration` (and `/fr/orbeon/theme-preview`). Configure the allowed roles (space- or comma-separated) in `properties-local.xml`:

```xml
<property
    as="xs:string"
    name="oxf.fr.configuration.roles"
    value="orbeon-config-admin"/>
```

Key rules for `oxf.fr.configuration.roles`:

* **Boot-only property**: `oxf.fr.configuration.roles` must be set in `properties-local.xml` (or a custom Java `PropertyProvider`). It cannot be set or overridden in the database through `/fr/orbeon/configuration`, preventing privilege escalation and accidental self-lockout.
* **Global only (no wildcards in property name)**: Configuration settings and secrets live in a single installation-wide document, so `oxf.fr.configuration.roles` takes no `.<app>.<form>` suffix and never falls back to `form-builder-permissions.xml`. When blank (the default), `/fr/orbeon/configuration` returns `403 Forbidden`.
* **Orthogonal**: Holding `oxf.fr.configuration.roles` does **not** automatically grant access to **System Console**, **Forms Admin**, **Analytics**, or **Form Builder**.
* **Wildcard value for local development**: Setting `value="*"` allows any user (authenticated or not) to open `/fr/orbeon/configuration`. Use `*` only in isolated local development environments, never in production.

### System Console Operator (`oxf.fr.console.roles`)

To let operations or SRE staff monitor JVM memory, caches, XForms static states, and live documents—and clear caches when troubleshooting—without granting access to Configuration secrets, form definitions, or form data, configure `oxf.fr.console.roles` (in `properties-local.xml` or in `/fr/orbeon/configuration` under **Admin Pages → System Console**):

```xml
<property
    as="xs:string"
    name="oxf.fr.console.roles"
    value="sre-ops, jvm-monitor"/>
```

`oxf.fr.console.roles` is global (no `.<app>.<form>` suffix) and independent of every other admin property and of `form-builder-permissions.xml`.

### Forms Administrator (`oxf.fr.forms-admin.roles` and `form-builder-permissions.xml`)

Forms Administrators manage published form definitions on `/fr/admin` (making forms available or unavailable, upgrading local/remote form definitions, deleting definitions, re-encrypting form data, exporting/purging data, and—when granted global `*/*` scope—running global **Reindex** and **Reload Properties**).

Configure `oxf.fr.forms-admin.roles` in `properties-local.xml` or in `/fr/orbeon/configuration` under **Admin Pages → Forms Admin**:

```xml
<property
    as="xs:string"
    name="oxf.fr.forms-admin.roles"
    value="forms-admin, release-manager"/>
```

How `oxf.fr.forms-admin.roles` interacts with `form-builder-permissions.xml`:

1. **When `oxf.fr.forms-admin.roles` has at least one role**:
   * **Role gate**: Access to `/fr/admin` is gated first by `oxf.fr.forms-admin.roles`. Users who do not hold a role listed in `oxf.fr.forms-admin.roles` receive `403 Forbidden` on `/fr/admin`, even if they have authoring roles in `form-builder-permissions.xml`.
   * **Application and form filtering**:
     * If `form-builder-permissions.xml` has **no** `<role>` elements (the default `<roles/>`, typical on Form Runner production servers), users matching `oxf.fr.forms-admin.roles` receive full `*/*` access across all applications and forms (including global **Reindex** and **Reload Properties**).
     * If `form-builder-permissions.xml` **does** define `<role>` elements, `form-builder-permissions.xml` filters which `app` and `form` names the `oxf.fr.forms-admin.roles` user can administer on `/fr/admin` (users matching `<role ... app="*" form="*"/>` receive `*/*` including global **Reindex**; users matching only scoped `<role>` entries see only those `app`/`form` definitions without global **Reindex**; users matching no `<role>` in a non-empty `form-builder-permissions.xml` receive `403 Forbidden`).
2. **When `oxf.fr.forms-admin.roles` is omitted or blank (2025.1 backward-compatible default)**:
   * `/fr/admin` uses `form-builder-permissions.xml` exactly as in [Orbeon Forms 2025.1](../../release-notes/orbeon-forms-2025.1.md) and earlier: empty `<roles/>` denies `/fr/admin` (`403`), scoped `<role>` entries grant scoped `/fr/admin` without global **Reindex**, and `<role ... app="*" form="*"/>` grants full `*/*` `/fr/admin` access including global **Reindex**.

### Analyst (`oxf.fr.analytics.roles.*.*`)

Access to **Forms Analytics** (`/fr/analytics`) and **Form Data Analytics** (`/fr/<app>/<form>/analytics`) is controlled **exclusively** by `oxf.fr.analytics.roles.*.*` (configured in `properties-local.xml` or in `/fr/orbeon/configuration` under **Admin Pages → Forms Analytics**). Neither `form-builder-permissions.xml` nor any other admin role property grants access to Analytics:

```xml
<!-- Global analytics access across all applications and forms -->
<property as="xs:string" name="oxf.fr.analytics.roles.*.*" value="executive-analyst"/>

<!-- Application-level analytics access -->
<property as="xs:string" name="oxf.fr.analytics.roles.hr.*" value="hr-analyst"/>

<!-- Form-level analytics access -->
<property as="xs:string" name="oxf.fr.analytics.roles.sales.order" value="order-analyst, finance-audit"/>
```

### Form Author (`form-builder-permissions.xml`)

Form Authors are configured in `WEB-INF/resources/config/form-builder-permissions.xml` by mapping roles to `app` and `form` names (see [Access control for editing forms](editing-forms.md)):

* Form Authors can create, edit, and publish forms in **Form Builder** (`/fr/orbeon/builder/*`) for their allowed `app` and `form` scope.
* When `oxf.fr.forms-admin.roles` is left blank, Form Authors also receive scoped access to `/fr/admin` (as in 2025.1); once `oxf.fr.forms-admin.roles` is set, Form Authors cannot access `/fr/admin` unless they also hold a role in `oxf.fr.forms-admin.roles`.
* Form Authors do **not** receive access to **Configuration** (`/fr/orbeon/configuration`), **System Console** (`/fr/console`), or **Analytics** (`/fr/analytics` and `/fr/<app>/<form>/analytics`) unless explicitly granted the corresponding role property.

---

## Securing each page

### Landing page

**Path**: `/fr/`

* **Page access**: By default, `/fr/` does not require a specific Orbeon Forms role so it can serve as a user workspace or portal entry point.
* **How contents are filtered**: What appears on `/fr/` depends on [`oxf.fr.landing.cards`](../feature/landing-page.md#configuration-properties) and the current user's permissions:
  * **Quick links (`quick-links`)**: Each link is individually filtered:
    * *Form Builder New* and *Form Builder Forms* appear only if Form Builder is installed and the user is authorized for Form Builder (`form-builder-permissions.xml` has no `<role>` elements, or matches at least one `<role>` for the user).
    * *Forms Admin* appears only if the user is authorized for `/fr/admin`.
    * *Configuration* appears only if Configuration is packaged and the user matches `oxf.fr.configuration.roles`.
    * *System Console* appears only in Orbeon Forms PE when the user matches `oxf.fr.console.roles`.
    * *Forms Analytics* appears only when the user matches `oxf.fr.analytics.roles.*.*` (globally or for at least one app/form).
    * *Published Forms* appears whenever included in the card's configured links.
  * **Published forms cards (`published-forms`) and Demo cards**: List only published, available forms that the user is allowed to open according to each form's [deployed-form permissions](deployed-forms.md) (for example, `create` to link to `/new`, or `list`/`read`/`update`/`delete` to link to `/summary`). When a card also displays in-progress Form Builder forms or edit links, those authoring entries are filtered by both `app` and `form` in `form-builder-permissions.xml`.
  * **Form data cards (`form-data`)**: Display submitted records only if the user has permission to list/read data on that form (or Form Builder permissions when the card points to `orbeon/builder`).
* **Locking down `/fr/`**:
  * On a public-facing Form Runner server where users open forms only through direct links (such as `/fr/acme/registration/new`), block `/fr/` at your reverse proxy or restrict it to authenticated users via `<security-constraint>` in `WEB-INF/web.xml`, and hide the navbar link by setting `oxf.fr.navbar.home-link.enable` to `false` (see [Form Runner navigation bar](../feature/navbar.md#landing-page-link)).
  * On an internal server where authenticated users use `/fr/`, customize `oxf.fr.landing.cards` to remove `demo-forms` (and `form-builder-forms` or `quick-links` if not needed).

### Published Forms page

**Path**: `/fr/forms`

* **Page access**: By default, `/fr/forms` does not require a specific Orbeon Forms role.
* **How contents are filtered**: `/fr/forms` lists only **published and available** non-library forms for which the current user has at least one [deployed-form permission](deployed-forms.md) (`create` to open `/new`, or `list`/`read`/`update`/`delete` to open `/summary`, depending on `oxf.fr.home.table.link-to`).
* **No elevation from admin or authoring roles**: `oxf.fr.configuration.roles`, `oxf.fr.console.roles`, `oxf.fr.forms-admin.roles`, `oxf.fr.analytics.roles.*.*`, and `form-builder-permissions.xml` are **intentionally ignored** on `/fr/forms`, so the page always shows the forms available to the user as a form filler/reviewer. Unavailable forms and library forms never appear on `/fr/forms`.
* **Locking down `/fr/forms`**: If you do not want users (especially anonymous users on a public server) to browse a directory of publicly accessible forms, block `/fr/forms` at your reverse proxy or require authentication via `<security-constraint>` in `WEB-INF/web.xml`.

### Forms Admin page

**Path**: `/fr/admin`

* **Page access**: Denied (`403 Forbidden`) by default. Access is governed by `oxf.fr.forms-admin.roles` and `form-builder-permissions.xml` (see [Forms Administrator](#forms-administrator-oxf-fr-forms-admin-roles-and-form-builder-permissions-xml) above).
* **Global vs. scoped Forms Admin**:
  * **Global (`*/*`) Forms Administrators** (via `oxf.fr.forms-admin.roles` with empty `<roles/>`, via `oxf.fr.forms-admin.roles` combined with `<role ... app="*" form="*"/>`, or via `<role ... app="*" form="*"/>` when `oxf.fr.forms-admin.roles` is blank) see all published form definitions across every application and form (including unavailable forms and library forms), can run all per-form operations (make available/unavailable, upgrade, delete, re-encrypt, push/pull with remote servers, export, and purge), and can run global **Reindex** and **Reload Properties** actions.
  * **Scoped Forms Administrators** (restricted to specific `app` / `form` entries in `form-builder-permissions.xml`) see and manage **only** the published form definitions matching their allowed `app` and `form` scope. Global **Reindex** and **Reload Properties** buttons (and the global `/fr/service/persistence/reindex` endpoint) are hidden and return `403 Forbidden`.
* **Defense in depth**: On a public-facing runtime server, also block `/fr/admin` at your reverse proxy or restrict `/fr/admin` in `WEB-INF/web.xml`.

### Configuration page

**Paths**: `/fr/orbeon/configuration/*` and `/fr/orbeon/theme-preview/*`

* **Page and data access**: Denied (`403 Forbidden`) by default. The Configuration UI (`/fr/orbeon/configuration/*`), its Theme Editor preview (`/fr/orbeon/theme-preview/*`), encrypted field verification (`/fr/service/persistence/verify-encryption`), and direct persistence access to `orbeon/configuration` data are restricted strictly to roles listed in `oxf.fr.configuration.roles`.
* **Summary page disabled**: Because `orbeon/configuration` is a singleton configuration form, `/fr/orbeon/configuration/summary` unconditionally returns `404 Not Found` (use `/fr/orbeon/configuration/new` instead).
* **No per-app/form scoping or `form-builder-permissions.xml` fallback**: Because configuration properties, encrypted operational passwords, integration secrets, and themes live in a single installation-wide configuration document—and app/form overrides can alter backend persistence providers, processes, and service URLs—`form-builder-permissions.xml` never grants access to `/fr/orbeon/configuration`.

### System Console page

**Path**: `/fr/console` *(Orbeon Forms PE)*

* **Page and action access**: Denied (`403 Forbidden`) by default. Both `/fr/console` and its cache management actions (clearing caches, resetting cache statistics) require a role listed in `oxf.fr.console.roles`.
* **No per-app/form scoping**: JVM heap, garbage collection, caches, XForms static states, and live document diagnostics are server-wide, so `form-builder-permissions.xml` and other role properties do not grant access to `/fr/console`.

### Analytics pages

**Paths**: `/fr/analytics` and `/fr/<app>/<form>/analytics`

* **Page and data access**: Denied (`403 Forbidden`) by default. A user's effective analytics scope is computed **exclusively** from `oxf.fr.analytics.roles.*.*` (`oxf.fr.analytics.roles`, `oxf.fr.analytics.roles.*.*`, `oxf.fr.analytics.roles.<app>.*`, `oxf.fr.analytics.roles.<app>.<form>`). Neither `form-builder-permissions.xml` nor `oxf.fr.configuration.roles` / `oxf.fr.forms-admin.roles` / `oxf.fr.console.roles` grants access to Analytics.
* **Forms Analytics (`/fr/analytics`)**:
  * Accessible whenever at least one `oxf.fr.analytics.roles` property matches the user's roles.
  * All KPIs, filter dropdowns, active and recent form sessions, HTTP user sessions, conversion funnels, request timings, published-form inventory tables, workflow stage breakdowns, and submitted-data charts are filtered to the user's allowed `(app, form)` pairs.
  * Resetting in-memory session statistics requires global `*/*` analytics access (`oxf.fr.analytics.roles.*.*`).
* **Form Data Analytics (`/fr/<app>/<form>/analytics`)**:
  * Accessible only when the user's analytics scope allows `<app>/<form>`.
  * Authorization is checked before checking whether the form exists, returning `403 Forbidden` rather than `404 Not Found` for unauthorized application/form names.

### Navigation bar Admin menu

When a user is authorized for at least one administrative or analytics page, Form Runner displays an **Admin** dropdown menu in the navigation bar containing only the links that user is permitted to open (**Forms Admin**, **Configuration**, **System Console**, **Forms Analytics**).

To hide the navigation bar **Admin** menu globally (even for authorized users), set:

```xml
<property
    as="xs:boolean"
    name="oxf.fr.navbar.admin-menu.enable"
    value="false"/>
```

*(Hiding the menu only removes the navigation shortcut; page-level authorization remains enforced on the underlying URLs.)*

---

## Filtering by app and form name

In `WEB-INF/resources/config/form-builder-permissions.xml`, each `<role>` element maps a role name to an `app` attribute and a `form` attribute:

```xml
<roles>
    <role name="all-forms-author" app="*"     form="*"/>
    <role name="hr-author"        app="hr"    form="*"/>
    <role name="leave-author"     app="hr"    form="leave"/>
</roles>
```

If a user holds multiple roles matching `<role>` entries, their permissions are **combined additively** (the union of all matching `(app, form)` pairs).

The table below summarizes how each `app` / `form` pattern in `form-builder-permissions.xml` affects every area of Orbeon Forms:

| Area | No `<role>` elements in file (default) | `<role ... app="*" form="*"/>` | `<role ... app="hr" form="*"/>` | `<role ... app="hr" form="leave"/>` |
| --- | --- | --- | --- | --- |
| **Form Builder** (`/fr/orbeon/builder/*` & FB MCP) | Open to anyone reaching the URL (`*/*`) | All apps and forms (`*/*`) | All forms in `hr` | Only `hr/leave` *(see note below on creating a new form)* |
| **Landing page** (`/fr/`) — authoring items & Quick Links | Form Builder links shown; admin/analytics links hidden (unless granted via role properties) | Form Builder links shown (plus Forms Admin link if `oxf.fr.forms-admin.roles` is blank or matched) | Form Builder links shown & in-progress items restricted to `hr` (plus Forms Admin link if `oxf.fr.forms-admin.roles` is blank or matched) | Form Builder links shown & in-progress items restricted to `hr/leave` (plus Forms Admin link if `oxf.fr.forms-admin.roles` is blank or matched) |
| **Published Forms** (`/fr/forms`) | No effect (uses deployed-form permissions) | No effect (uses deployed-form permissions) | No effect (uses deployed-form permissions) | No effect (uses deployed-form permissions) |
| **Forms Admin** (`/fr/admin`) — when `oxf.fr.forms-admin.roles` is blank | Denied (`403`) | All apps and forms (`*/*`), including global **Reindex** & **Reload Properties** | Only `hr` forms; no global **Reindex** or **Reload Properties** | Only `hr/leave`; no global **Reindex** or **Reload Properties** |
| **Forms Admin** (`/fr/admin`) — when `oxf.fr.forms-admin.roles` is set | Allowed (`*/*` + global **Reindex**) **only** for roles in `oxf.fr.forms-admin.roles`; `403` otherwise | Allowed (`*/*` + global **Reindex**) **only** if user also matches `oxf.fr.forms-admin.roles`; `403` otherwise | Only `hr` forms (no global **Reindex**) **only** if user also matches `oxf.fr.forms-admin.roles`; `403` otherwise | Only `hr/leave` (no global **Reindex**) **only** if user also matches `oxf.fr.forms-admin.roles`; `403` otherwise |
| **Configuration** (`/fr/orbeon/configuration`) | No effect — controlled solely by `oxf.fr.configuration.roles` | No effect — controlled solely by `oxf.fr.configuration.roles` | No effect — controlled solely by `oxf.fr.configuration.roles` | No effect — controlled solely by `oxf.fr.configuration.roles` |
| **System Console** (`/fr/console`, PE) | No effect — controlled solely by `oxf.fr.console.roles` | No effect — controlled solely by `oxf.fr.console.roles` | No effect — controlled solely by `oxf.fr.console.roles` | No effect — controlled solely by `oxf.fr.console.roles` |
| **Forms & Form Data Analytics** (`/fr/analytics`, `/fr/<app>/<form>/analytics`) | No effect — controlled solely by `oxf.fr.analytics.roles.*.*` | No effect — controlled solely by `oxf.fr.analytics.roles.*.*` | No effect — controlled solely by `oxf.fr.analytics.roles.*.*` | No effect — controlled solely by `oxf.fr.analytics.roles.*.*` |

### Note on specific `form` names in Form Builder

When a role restricts both `app` and `form` (for example, `app="hr" form="leave"`):

* **Form Builder Summary, Edit/View, Publish, Landing cards, and MCP** all enforce both `app` and `form`:
  * The Form Builder Summary page (`/fr/orbeon/builder/summary`) and Landing page authoring cards list only `hr/leave`.
  * Opening `/fr/orbeon/builder/edit/<id>` or `/view/<id>` for any form definition other than `hr/leave` returns `403 Forbidden`.
  * Publishing a form definition (or calling Form Builder MCP tools) for any application/form name other than `hr/leave` is rejected with `403 Forbidden`.
* **Form Builder New (`/fr/orbeon/builder/new`)**: When creating a brand-new form, Form Builder constrains the application choice to `hr` and pre-fills the form name with `leave`, while still allowing the form name input field in the Form Settings dialog to be edited. If the author changes the form name to an unauthorized name and saves a draft, they will **not** be able to publish it, see it on the Form Builder Summary page, or reopen it in Form Builder. In practice, specific `form` restrictions work best when maintaining an existing form (`hr/leave`) rather than creating new forms.

---

## Complete configuration example

The following setup cleanly separates duties across five personas:

* **`config-admin`**: **Configuration** (`/fr/orbeon/configuration`) access only—no automatic access to submitted form analytics, Form Builder, or Forms Admin.
* **`sre-team`**: **System Console** (`/fr/console`) access only.
* **`release-admin`** (also holding `all-forms` in `form-builder-permissions.xml` when `<role>` entries are present): full **Forms Admin** (`/fr/admin`) across all applications, including global **Reindex**.
* **`hr-authors`**: **Form Builder** authoring for `hr` forms only—cannot open `/fr/admin` unless also granted `release-admin` (in which case `/fr/admin` is scoped to `hr` forms without global **Reindex**).
* **`leadership-analytics`** and **`hr-analyst`**: read-only **Analytics** globally or for `hr` forms only.

In `WEB-INF/resources/config/properties-local.xml`:

```xml
<properties xmlns:xs="http://www.w3.org/2001/XMLSchema">
    <property as="xs:string" name="oxf.fr.configuration.roles"   value="config-admin"/>
    <property as="xs:string" name="oxf.fr.console.roles"         value="sre-team"/>
    <property as="xs:string" name="oxf.fr.forms-admin.roles"     value="release-admin"/>
    <property as="xs:string" name="oxf.fr.analytics.roles.*.*"   value="leadership-analytics"/>
    <property as="xs:string" name="oxf.fr.analytics.roles.hr.*"  value="hr-analyst"/>
</properties>
```

In `WEB-INF/resources/config/form-builder-permissions.xml`:

```xml
<roles>
    <role name="all-forms"    app="*"  form="*"/>
    <role name="hr-authors"   app="hr" form="*"/>
    <role name="leave-editor" app="hr" form="leave"/>
</roles>
```

---

## Security considerations

* **Boot-only protection of `oxf.fr.configuration.roles`**: Because `/fr/orbeon/configuration` stores overrides in the relational database, Orbeon Forms rejects `oxf.fr.configuration.roles` from database-backed configuration, custom properties, and encrypted database secrets. Only administrators with filesystem or deployment access to `properties-local.xml` can modify who holds Configuration privileges. Note that users granted `oxf.fr.configuration.roles` can modify runtime properties in `/fr/orbeon/configuration`—including `oxf.fr.console.roles`, `oxf.fr.forms-admin.roles`, and `oxf.fr.analytics.roles.*.*`—so assign `oxf.fr.configuration.roles` only to trusted platform administrators.
* **Require authentication at the container or reverse proxy**: Orbeon Forms evaluates roles supplied by your servlet container or authenticating reverse proxy (see [Users and authentication](users.md)). Configure `<security-constraint>` rules in `WEB-INF/web.xml` or reverse-proxy authentication rules so unauthenticated requests to `/fr/admin`, `/fr/orbeon/configuration/*`, `/fr/console`, `/fr/analytics`, `/fr/*/*/analytics`, and `/fr/orbeon/builder/*` are prompted to sign in (or blocked on public-facing runtime instances).
* **Prevent header spoofing**: When using header-driven authentication (`oxf.fr.authentication.method` set to `header`), ensure Orbeon Forms only accepts traffic from your authenticating reverse proxy and that the proxy strips all client-supplied `Orbeon-*` and role headers before injecting verified user headers. See [Prevent header spoofing](users.md#prevent-header-spoofing) and the [Security checklist](../../configuration/advanced/security-checklist.md).

## See also

* [Users and authentication in Form Runner](users.md)
* [Access control for deployed forms](deployed-forms.md)
* [Access control for editing forms](editing-forms.md)
* [Security checklist](../../configuration/advanced/security-checklist.md)
* [Encrypted configuration secrets and root key rotation](../../configuration/advanced/secrets.md)
* [Form Runner Landing page](../feature/landing-page.md)
* [Form Runner Published Forms page](../feature/published-forms-page.md)
* [Form Runner Forms Admin page](../feature/forms-admin-page.md)
* [Form Runner navigation bar](../feature/navbar.md)
