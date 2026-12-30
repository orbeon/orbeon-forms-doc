# Allowed external HTTP service URLs

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Rationale

User forms can invoke external HTTP and HTTPS endpoints through Form Builder HTTP Services, Dynamic Dropdowns, external `<xf:instance>` elements, or `send()` actions in form-defined processes. Because Orbeon Forms executes these requests from the server rather than from the user's browser, unrestricted outbound URLs can expose a deployment to Server-Side Request Forgery (SSRF) — such as probing internal corporate services or cloud instance metadata endpoints like `169.254.169.254` — or allow a form to send form data to an unapproved external host.

Starting with [Orbeon Forms 2026.1](../../release-notes/orbeon-forms-2026.1.md), Form Runner restricts which external `http://` and `https://` URLs user forms are allowed to call using a secure-by-default allowlist, paired with built-in protection against non-public IP addresses and HTTP redirects.

## Where restrictions apply

Form Runner automatically enforces external URL restrictions on all user-defined forms on Detail pages (in `new`, `edit`, `view`, and `pdf` modes), covering:

* **Form Builder HTTP Services** and any `<xf:submission>` elements in the form or section templates (including synchronous, asynchronous, cached, binary `application/octet-stream`, and `multipart/form-data` submissions)
* **Dynamic Dropdown controls** (`fr:databound-select1` and `fr:databound-select1-search` / `fr:databound-select`)
* **External `<xf:instance src="...">` / `<xf:instance resource="...">` elements**
* **`send()` actions in form-defined or database-configured processes**
* **HTTP `30x` redirect targets**, which are validated against both the URL allowlist and IP restrictions on every redirect hop before following the redirect
* **The Form Builder HTTP Service Test button**, which evaluates requests against the edited form's configured policy

Form Runner automatically strips any author-supplied `xxf:allowed-external-urls` or `xxf:allow-private-ips` attributes in user forms so these restrictions cannot be bypassed.

In Form Builder, the policy for the form being edited is also checked at design time:

* The **HTTP Service Editor** (*Resource URL*) and **Dynamic Dropdown / Choices from Service settings** (*Resource URL*) validate static URLs and the static prefix of dynamic URL templates (such as `https://api.example.com/v1/users/{$user-id}`) as you type.
* **[Check Form](../../form-builder/check-form.md)** flags any HTTP service or dynamic dropdown whose resource URL is disallowed for the form.

### What is not affected

* **Internal Orbeon Forms services** (such as `/fr/service/custom/**`) are governed separately by [Allowed internal service paths](form-runner-allowed-internal-paths.md).
* **Built-in Form Runner features** — such as form loading and saving, remote form publishing, S3 storage and `send-s3()`, email delivery, Captcha verification, AI Assistant requests, and `send()` actions in processes defined in `properties-local.xml` — are unaffected.
* **Internal Form Runner pages** (such as Form Builder itself, the Summary page, the Landing page, the Forms Admin page, and the Configuration page) are not restricted.
* **Browser-side navigations** — such as `navigate()`, `<xf:load>`, and client-side `GET` submissions with `replace="all"` — run in the user's browser rather than on the Orbeon Forms server and are unaffected.
* **Local `echo:` test URLs** in the Form Builder HTTP Service Editor continue to work without configuration, as they echo request payloads in memory without making network connections.

## Default configuration

By default, external HTTP and HTTPS URLs are **denied** for user forms, and connections or DNS resolutions to non-public IP addresses are **blocked**:

```xml
<property as="xs:string"  name="oxf.fr.service.http.allowed-urls.*.*"      value=""/>
<property as="xs:boolean" name="oxf.fr.service.http.allow-private-ips.*.*" value="false"/>
```

Built-in per-form rules are included only for the two `orbeon-features` demo forms that call public sample APIs (`orbeon-features/nobel-prizes` and `orbeon-features/controls`).

## Configuring allowed external URLs

You can configure allowed external HTTP service URLs either:

* Dynamically in the **[Configuration page](../configuration-ui.md)** under **Authentication & Security → HTTP Services → Allowed External HTTP Service URLs** (at Global, Application, Application & Form, or [Property Profile](property-profiles.md) scope), or
* In `properties-local.xml` using the `oxf.fr.service.http.allowed-urls.*.*` property.

### Property name format

Like standard Form Runner properties, you can configure `oxf.fr.service.http.allowed-urls` globally or override it per application and per form name (most specific scope wins):

* Globally: `oxf.fr.service.http.allowed-urls.*.*`
* Per application: `oxf.fr.service.http.allowed-urls.<app>.*`
* Per form: `oxf.fr.service.http.allowed-urls.<app>.<form>`

### Rule syntax

The property value is a whitespace- or comma-separated list of URL rules evaluated in order (**last matching rule wins**, default deny):

* `+` (optional, default) allows matching URLs; `-` denies matching URLs.
* `*` matches any public external `http://` or `https://` URL; `-*` clears all prior rules in the same list.
* **Scheme wildcards**: `https://*` or `http://*` matches any host and port on that scheme.
* **Subdomain wildcards**: `https://*.example.com` or `https://*.example.com/v1` matches any subdomain of `example.com` (for example, `api.example.com` or `us.api.example.com`, on default port `443` unless `:port` or `:*` is specified), without matching bare `example.com`.
* **URL prefixes and path patterns**: `https://api.example.com[:port|:*][/path][?queryPrefix]` matches:
  * **Scheme**: exact `http` or `https`.
  * **Host**: case-insensitive exact hostname or IP literal.
  * **Port**: exact effective port (`443` for `https`, `80` for `http`, an explicit `:port` such as `:8443`, or `:*` for any port).
  * **Path prefix or segment globs**: clean path-segment boundary prefix matching — for example, `https://api.example.com/v1` matches `/v1`, `/v1/`, and `/v1/customers`, but **not** `/v10`. You can also use `*` (any single non-empty path segment) and `**` (zero or more segments), such as `https://api.example.com/v1/*/orders`.
  * **Query prefix** *(optional)*: when `?queryPrefix` is included in a rule, the target URL's query string must start with `queryPrefix`; when omitted, any query string is allowed.

User credentials (`user:pass@`) and `#fragment` components are not allowed in rule patterns. Target URLs containing path traversal segments (`..`, `.`), encoded slashes (`%2f`), backslashes (`\`, `%5c`), repeated slashes (`//`), or control characters are always rejected.

### Examples

Allowing specific REST API prefixes for all forms in the `acme` application:

```xml
<property
    as="xs:string"
    name="oxf.fr.service.http.allowed-urls.acme.*"
    value="https://api.crm.acme.example/v2 https://geo.example.org/lookup"/>
```

Allowing any `https://` service under `*.acme.example` except an internal administration host:

```xml
<property
    as="xs:string"
    name="oxf.fr.service.http.allowed-urls.acme.*"
    value="https://*.acme.example -https://admin.acme.example"/>
```

Allowing any public `https://` URL for a specific form:

```xml
<property
    as="xs:string"
    name="oxf.fr.service.http.allowed-urls.acme.webhook-tester"
    value="https://*"/>
```

> [!TIP]
> When passing API keys, bearer tokens, or HTTP Basic passwords to an allowed external service, store them as [encrypted configuration secrets](../advanced/secrets.md#form-access-policies-and-outbound-url-restrictions) with **HTTP Services only** access and matching **Allowed URL Prefixes**, rather than hardcoding credentials in form definitions.

## Protection against non-public IP addresses (SSRF guard)

Even when an external hostname or wildcard rule (such as `https://*` or `*`) is allowlisted, Form Runner blocks connections and HTTP redirects to non-public hosts and IP addresses by default (`oxf.fr.service.http.allow-private-ips.*.*` defaults to `false`).

Both literal host checks and **DNS resolution checks** are enforced on the initial request and on every HTTP redirect hop (mitigating DNS rebinding and open-redirect SSRF attacks), blocking:

* **Loopback**: `localhost`, `*.localhost`, `127.0.0.0/8`, and `::1`
* **Link-local and cloud metadata services**: `169.254.0.0/16` (including `169.254.169.254`) and `fe80::/10`
* **Private networks**: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` (RFC 1918), and `fc00::/7` (IPv6 Unique Local Addresses)
* **Carrier-Grade NAT and special-use ranges**: `100.64.0.0/10`, unspecified (`0.0.0.0/8`, `::`), multicast, documentation/reserved ranges, and IPv6-embedded non-public IPv4 addresses (IPv4-mapped, NAT64, and 6to4)

### Allowing on-premises private-network endpoints

> [!IMPORTANT]
> For security, `oxf.fr.service.http.allow-private-ips.*.*` (as well as `oxf.xforms.allow-private-ips` and `oxf.xforms.allowed-external-urls`) is a **boot-only** property that must be configured in `properties-local.xml`. Overrides stored in the database (Configuration page) are rejected.

If a form needs to call an internal microservice hosted on a private network (for example, `https://erp.internal.acme.local:8443/api`), allowlist the service's URL prefix and enable `oxf.fr.service.http.allow-private-ips` for that application or form in `properties-local.xml`:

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

When enabling `allow-private-ips` for a scope, always pair it with explicit URL prefixes (never `*` or `https://*`) so forms in that scope can reach only the intended internal service and cannot probe arbitrary internal hosts or cloud metadata endpoints.

## See also

* [Allowed internal service paths](form-runner-allowed-internal-paths.md)
* [Low-level XForms allowed external HTTP service URLs configuration](xforms.md#allowed-external-http-service-urls)
* [Form Builder HTTP services](../../form-builder/http-services.md)
* [Form Builder database services](../../form-builder/database-services.md#configuration-and-security)
* [Encrypted configuration secrets and root key rotation](../advanced/secrets.md)
* [Security configuration](../advanced/security.md#allowed-external-http-service-urls-in-user-forms)
