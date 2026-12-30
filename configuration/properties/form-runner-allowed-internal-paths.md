# Allowed internal service paths

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Rationale

User forms can invoke server-side services through Form Builder HTTP Services, Dynamic Dropdowns, external `<xf:instance>` elements, or `send()` actions in form-defined processes. When such a request targets the same Orbeon Forms server, it is executed internally with server-side trust. Without restrictions, a form author could call sensitive internal endpoints (such as direct relational or S3/filesystem persistence providers, publishing, reindexing, or export services) or read server resources using non-HTTP URI schemes like `oxf:`.

Starting with [Orbeon Forms 2026.1](../../release-notes/orbeon-forms-2026.1.md), Form Runner restricts which internal service paths and URI schemes user forms are allowed to call, using a secure-by-default allowlist.

## Where restrictions apply

Form Runner automatically enforces internal service restrictions on all user-defined forms on Detail pages (in `new`, `edit`, `view`, and `pdf` modes), covering:

* **Form Builder HTTP Services** and any `<xf:submission>` elements in the form or section templates (including cached submissions)
* **Dynamic Dropdown controls** (`fr:databound-select1` and `fr:databound-select1-search` / `fr:databound-select`)
* **External `<xf:instance src="...">` / `<xf:instance resource="...">` elements**
* **`send()` actions in form-defined or database-configured processes**
* **The Form Builder HTTP Service Test button**, which evaluates requests against the edited form's configured policy

Form Runner automatically strips any author-supplied `xxf:internal-services` or `xxf:allowed-internal-paths` attributes in user forms so these restrictions cannot be bypassed.

In addition, when a restricted user form calls an allowed internal service, custom `Orbeon-*` headers supplied by the form (such as `Orbeon-Username`, `Orbeon-Roles`, `Orbeon-Credentials`, `Orbeon-Datasource`, or `Orbeon-Token`) are automatically stripped, leaving only `Orbeon-Form-Definition-Version` and standard authentication derived from the user's real session.

### What is not affected

* **External `http://` and `https://` services** hosted outside Orbeon Forms are governed separately by [Allowed external HTTP service URLs](form-runner-allowed-external-urls.md).
* **Built-in Form Runner features** — such as form loading and saving, *Suggest values from existing records*, PDF/email generation, and processes defined in `properties-local.xml` — are unaffected.
* **Internal Form Runner pages** (such as Form Builder itself, the Summary page, the Landing page, the Forms Admin page, and the Configuration page) are not restricted.
* **Database services** (`/fr/service/custom/orbeon/database`) are governed separately by their own per-form enablement and datasource allowlist (see [Form Builder database services — Configuration and security](../../form-builder/database-services.md#configuration-and-security)).

## Default baseline configuration

By default, user forms can only call `http:` or `https:` URLs (non-HTTP schemes such as `oxf:` and `file:` are denied). For internal URLs pointing back to Orbeon Forms, the default baseline policy is:

```xml
<property as="xs:string" name="oxf.fr.detail.service.allowed-internal-paths.private">
    /fr/service/custom/**
    -/fr/service/custom/orbeon/builder/**
    -/fr/service/custom/*/crud/**
</property>
```

* **Allowed by default:**
  * Custom services under `/fr/service/custom/**` (for example, built-in demo services such as `/fr/service/custom/orbeon/controls/countries` and your own custom `.xpl` services), **excluding** Form Builder's internal `/fr/service/custom/orbeon/builder/**` services and custom persistence CRUD routes (`/fr/service/custom/*/crud/**`).
* **Denied by default:**
  * Direct persistence and attachment providers (`/fr/service/postgresql/**`, `/fr/service/mysql/**`, `/fr/service/oracle/**`, `/fr/service/sqlserver/**`, `/fr/service/db2/**`, `/fr/service/sqlite/**`, `/fr/service/s3/**`, `/fr/service/filesystem/**`, `/fr/service/resource/**`, `/fr/service/*/reindex/**`).
  * Persistence proxy endpoints (`/fr/service/persistence/**`), including CRUD, search, metadata, export, purge, reindex, and re-encryption.
  * Form Runner management, publishing, background, AI, and MCP endpoints.
  * Non-HTTP URI schemes (`oxf:`, `file:`, `input:`, etc.).
  * Any path containing traversal segments (`..`, `.`), encoded slashes (`%2f`), backslashes, repeated slashes (`//`), or control characters.

## Customizing allowed internal paths

In most deployments, customizing allowed internal paths is not expected to be commonly needed — the default configuration already permits custom services under `/fr/service/custom/**` and all built-in Form Runner functionality (external HTTP/HTTPS services are configured separately via [Allowed external HTTP service URLs](form-runner-allowed-external-urls.md)).

When a specific form does need to call another internal Orbeon Forms service (or when you want to tighten the defaults further), you can customize the allowed internal paths in `properties-local.xml` using the `oxf.fr.detail.service.allowed-internal-paths.*.*` property.

> [!IMPORTANT]
> For security, `oxf.fr.detail.service.allowed-internal-paths.*.*` (as well as `.private` and `oxf.xforms.allowed-internal-paths`) is a **boot-only** property that must be configured in `properties-local.xml`. Overrides stored in the database (Configuration page) are ignored.

### Property name format

Like standard Form Runner properties, you can configure it globally or override it per application and per form name:

* Globally: `oxf.fr.detail.service.allowed-internal-paths.*.*`
* Per application: `oxf.fr.detail.service.allowed-internal-paths.<app>.*`
* Per form: `oxf.fr.detail.service.allowed-internal-paths.<app>.<form>`

### Rule syntax

The value is a whitespace-separated list of path rules evaluated in order (**last matching rule wins**, default deny) on top of the baseline configuration:

* `+` (optional, default) allows matching paths; `-` denies matching paths.
* `*` as a path segment matches any single non-empty segment.
* `**` as a path segment matches zero or more segments.
* `-*` (or `-/**`) clears all prior rules so you can start from an empty allowlist.
* `*` (or `/**`) matches all valid normalized internal paths.

### Allowing the persistence Search API for a specific form

One example use case is allowing a form to search records of another form via `/fr/service/persistence/search/<app>/<form>`:

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.service.allowed-internal-paths.acme.order"
    value="+/fr/service/persistence/search/acme/customers"/>
```

Or to allow searching any form within the `acme` application:

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.service.allowed-internal-paths.acme.*"
    value="+/fr/service/persistence/search/acme/*"/>
```

Note that the Search API still enforces the current user's configured Form Runner permissions on the target form, and caller-supplied `Orbeon-*` credential headers are stripped automatically.

### Restricting custom services further

To disallow all custom services except a specific endpoint for a form:

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.service.allowed-internal-paths.acme.restricted-form"
    value="-/fr/service/custom/** +/fr/service/custom/acme/lookup"/>
```

To deny all internal services completely for a form:

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.service.allowed-internal-paths.acme.external-only"
    value="-*"/>
```

## See also

* [Allowed external HTTP service URLs](form-runner-allowed-external-urls.md)
* [Low-level XForms allowed internal service paths configuration](xforms.md#allowed-internal-service-paths)
* [Allowed XPath functions in formulas and expressions](form-runner-allowed-functions.md)
* [Form Builder HTTP services](../../form-builder/http-services.md)
* [Form Builder database services](../../form-builder/database-services.md#configuration-and-security)
* [Security configuration](../advanced/security.md#allowed-internal-service-paths-in-user-forms)
