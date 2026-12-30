# Encrypted configuration secrets and root key rotation

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

When managing configuration through the **Configuration** web UI (`/fr/orbeon/configuration`), Orbeon Forms stores overridden settings in the relational database. To ensure sensitive credentials—such as field-level encryption passwords, access token passwords, SMTP or S3 passwords, and REST API tokens—are never stored in cleartext in the database, Orbeon Forms encrypts every secret at rest using a **root key** (acting as a Key Encryption Key, or KEK).

You can adopt secret management progressively without deploying external infrastructure upfront:

1. **Step 1 — File-based baseline (`properties-local.xml`):** Keep operational passwords in `WEB-INF/resources/config/properties-local.xml` on the server filesystem with restricted OS file permissions. No database-stored secrets are required.
2. **Step 2 — Database-encrypted secrets with a local root key:** Configure a single root key outside the database (via an environment variable or `properties-local.xml`), and manage operational passwords, server credentials, and form integration secrets through `/fr/orbeon/configuration`.
3. **Step 3 — Container / secret-manager file mounts or custom providers:** Inject the root key from a mounted secret file (`ORBEON_CRYPTO_ROOT_KEY_FILE`—supported out of the box with Docker Secrets, Kubernetes `Secret` volumes, and HashiCorp Vault / AWS / Azure / GCP CSI Secrets Store drivers) so no secret appears in `properties-local.xml` or process environment variables, or fetch secrets dynamically using the [Property provider API](../../form-runner/api/other/property-provider.md).

## Key architecture: root key vs. operational passwords

Orbeon Forms uses a two-tier key hierarchy that separates the **root key** outside the database from the operational passwords and integration secrets stored inside `/fr/orbeon/configuration`:

![Root key, configuration secrets, and encrypted form data](../images/secrets-architecture.svg)

1. **Outside the database:** The **root key** (`oxf.crypto.root.key` or `ORBEON_CRYPTO_ROOT_KEY*`) is loaded from a mounted secret file, an environment variable, or `properties-local.xml`, and is never stored in the database.
2. **Encrypted at rest in the database:** The root key encrypts the configuration secrets saved in `/fr/orbeon/configuration`—including the access token password, integration and server secrets, and the field-level encryption password. Submitted form fields and attachments are encrypted by the **field-level encryption password**, not directly by the root key.
3. **Runtime uses:** Orbeon Forms decrypts configuration secrets in server memory to encrypt `?fr-access-token=…` links, authenticate outbound HTTP, SMTP, and S3 calls, and encrypt or decrypt submitted form data. Because of this two-tier separation, rotating the root key only re-encrypts the configuration entry in `/fr/orbeon/configuration`—submitted form data and attachments remain untouched.

| Key / Secret | Configuration | Where Stored | What Rotating It Affects |
| :--- | :--- | :--- | :--- |
| **Root key** | [`oxf.crypto.root.key`](../properties/general.md#oxf.crypto.root.key) *(or `ORBEON_CRYPTO_ROOT_KEY[_FILE]`)* | Boot-only (mounted file, environment variable, or `properties-local.xml`; **never** in the database) | Re-encrypts configuration secrets in `/fr/orbeon/configuration` in one click (**no** form data or attachments need to be re-encrypted) |
| **Field-level encryption password** | [`oxf.fr.field-encryption.password`](../../form-builder/field-level-encryption.md) | `properties-local.xml` or encrypted in `/fr/orbeon/configuration` | Requires configuring `.read-fallback` and running [bulk re-encryption](../../form-runner/feature/forms-admin-page.md#re-encryption) on `/fr/admin` across forms with encrypted fields or attachments |
| **Access token password** | [`oxf.fr.access-token.password`](../../form-runner/access-control/tokens.md) | `properties-local.xml` or encrypted in `/fr/orbeon/configuration` | Immediately revokes unexpired `?fr-access-token=...` links; does not affect stored form data |
| **General crypto password** | [`oxf.crypto.password`](../properties/general.md#oxf.crypto.password) | Boot-only (`properties-local.xml`; **never** in the database) | Invalidates active in-flight browser sessions and transient runtime tokens; also acts as the fallback root key when no dedicated root key is set |
| **Integration & server secrets** | Managed in `/fr/orbeon/configuration` (or `properties-local.xml`) | Encrypted in `/fr/orbeon/configuration` (or plain text in `properties-local.xml`) | Takes effect immediately for subsequent service calls or server operations |

## Configuring the root key

### Resolution precedence

Orbeon Forms resolves the active root key from boot sources in the following order of precedence (highest to lowest):

1. **`ORBEON_CRYPTO_ROOT_KEY_FILE`**: Path to a UTF-8 file containing the root key (for example, `/run/secrets/orbeon_root_key`; surrounding whitespace and trailing newlines added by secret mounts or editors are trimmed automatically). Recommended for containers and secret-manager volume mounts.
2. **`ORBEON_CRYPTO_ROOT_KEY`**: Environment variable containing the root key.
3. **`oxf.crypto.root.key`**: Property in `properties-local.xml`:

    ```xml
    <property
        as="xs:string"
        name="oxf.crypto.root.key"
        value="SET A STRONG RANDOM ROOT KEY"/>
    ```

4. **Automatic fallback to the general crypto password**: If none of the three dedicated root key sources above is set, Orbeon Forms falls back to [`oxf.crypto.password`](../properties/general.md#oxf.crypto.password) in `properties-local.xml`.

{% hint style="info" %}
We recommend setting a dedicated `ORBEON_CRYPTO_ROOT_KEY_FILE` (or `oxf.crypto.root.key`) separate from `oxf.crypto.password` so you can rotate session/runtime keys and the root key on independent schedules. If you start with `oxf.crypto.password` and later configure a dedicated root key, Orbeon Forms automatically retains `oxf.crypto.password` as a fallback root key so existing database secrets remain readable until you re-encrypt them.
{% endhint %}

### Key strength and FIPS 140-3 requirements

* When [`oxf.crypto.check-password-strength`](../properties/general.md#oxf.crypto.check-password-strength) is `true` (the default), Orbeon Forms validates the strength of configured root keys and operational passwords.
* When [`oxf.crypto.fips-mode`](fips.md) is `true`, all configured root keys (including `.read-fallback` root keys) and operational passwords must be at least **15 UTF-8 bytes (120 bits)**.
* All `oxf.crypto.*` properties (and the deprecated `oxf.xforms.password`) are boot-only and cannot be set in the database.

## Zero-downtime root key rotation

You can rotate the root key without downtime or re-encrypting form data:

1. **Configure the new active root key and move the previous root key to `read-fallback`**:
   * Set the new root key via `ORBEON_CRYPTO_ROOT_KEY_FILE`, `ORBEON_CRYPTO_ROOT_KEY`, or `oxf.crypto.root.key`.
   * Set the previous root key via one of:
     * `ORBEON_CRYPTO_ROOT_KEY_READ_FALLBACK_FILE`
     * `ORBEON_CRYPTO_ROOT_KEY_READ_FALLBACK`
     * `oxf.crypto.root.key.read-fallback` in `properties-local.xml`

     ```xml
     <property
         as="xs:string"
         name="oxf.crypto.root.key"
         value="NEW_STRONG_ROOT_KEY"/>
     <property
         as="xs:string"
         name="oxf.crypto.root.key.read-fallback"
         value="PREVIOUS_STRONG_ROOT_KEY"/>
     ```

   * Restart Orbeon Forms (or save `properties-local.xml` / update the mounted `*_FILE` file in place). Existing database secrets continue to decrypt seamlessly using the fallback root key, while any newly saved secrets use the new active root key.
2. **Re-encrypt database secrets with the active root key**:
   * Open `/fr/orbeon/configuration` and navigate to **Encryption & Secrets**.
   * A **Root Key Rotation Pending** banner shows how many secrets are still encrypted with a fallback root key (`Fallback Root Key` badge).
   * Click **Re-encrypt Secrets with Active Root Key**, then click **Save**. All database secrets are re-encrypted on the server under the new active root key without exposing secret values to the browser.
3. **Remove the fallback root key**:
   * Once all secrets show the `Encrypted in Database` status badge (no `Fallback Root Key` badges remain), remove the `*_READ_FALLBACK*` file, environment variable, or property.

## Managing secrets in the Configuration UI

All secret dialogs in `/fr/orbeon/configuration` are **write-only**: once saved, secret values are never displayed again or sent back to the browser.

### Importing existing secrets from `properties-local.xml`

When a built-in password or server credential is currently configured in `properties-local.xml` (showing the `Configured in properties-local.xml` badge) and a root key is available, an **Import to Database** button appears on its card:

* Clicking **Import to Database** reads the current secret on the server and encrypts it under the active root key without changing its value or sending it through the browser.
* After clicking **Save**, the encrypted database entry overrides `properties-local.xml` (`Overrides properties-local.xml` badge). You can then remove the plain-text property from `properties-local.xml`—for `oxf.fr.field-encryption.password`, no form data or attachments need to be re-encrypted because the underlying field-encryption password has not changed.

### Built-in operational passwords and server credentials

Orbeon Forms exposes its built-in server passwords and provider credentials directly in their corresponding `/fr/orbeon/configuration` categories:

* **Field-Level Encryption (`oxf.fr.field-encryption.password`)** (PE): Managed under **Encryption & Secrets** → **Field-Level Encryption** (marked **Danger Area**).
  * Provides a built-in random password generator, strength and length validation, and mandatory confirmation checks reminding you to back up the password externally and re-encrypt existing form data soon.
  * **Rotating the password**: When rotating an existing field-encryption password (whether stored in the database or in `properties-local.xml`), the dialog automatically stages the previous password in `oxf.fr.field-encryption.password.read-fallback` so existing encrypted form data remains readable while you run [re-encryption](../../form-runner/feature/forms-admin-page.md#re-encryption) on `/fr/admin`. If you edit the new password again before saving, the original active password remains preserved as the read-fallback password.
  * **Destructive-change confirmation**: If a read-fallback password is already saved from an earlier rotation (or if you uncheck keeping the previous password as fallback, or replace an existing fallback password), the dialog displays a danger warning and requires typing `ROTATE` or `REPLACE` to prevent accidentally losing access to older un-re-encrypted records.
  * **Verifying encrypted data before clearing fallback**: Click **Verify Encrypted Data** in the **Field-Level Encryption** header to scan encrypted form records and attachments in the background. Orbeon Forms reports whether all encrypted records now decrypt with the active password—or lists any form versions (e.g. `app/form v1`) that still require the read-fallback password—so you know when it is safe to clear `oxf.fr.field-encryption.password.read-fallback`.
* **Access Token Password (`oxf.fr.access-token.password`)**: Managed under **Authentication & Security** (below **Access Token Validity** and **State Token Validity**).
* **MCP Token Password (`oxf.fr.mcp.token.password`)** (PE): Managed under **MCP** (**MCP Tokens**), with built-in strong password generation, validation, and one-click import of a legacy `oxf.fb.mcp.token.password` from `properties-local.xml`.
* **Email Transport Credentials (`oxf.fr.email.smtp.credentials.*.*`, `oxf.fr.email.sendgrid.api-key.*.*`)**: Managed under **Email** → **Transport & SMTP Server**, globally or overridden per application, form, or profile.
* **Captcha Secret Keys (`oxf.xforms.xbl.fr.recaptcha.v2.private-key.*.*`, `oxf.xforms.xbl.fr.recaptcha.v3.private-key.*.*`, `oxf.xforms.xbl.fr.friendly-captcha.private-key.*.*`)**: Managed under **Detail Page** → **Captcha** alongside their public site keys and widget settings, globally or overridden per application, form, or profile.
* **AI Assistant Proxy Keys (`oxf.fb.ai.proxy.api-key`, `oxf.fb.ai.proxy.friendly-captcha.private-key`, `oxf.fr.ai.proxy.api-key`, `oxf.fr.ai.proxy.friendly-captcha.private-key`)** (PE): Managed under **AI Assistant** (**Form Builder AI Assistant** and **Form Runner AI Assistant**).
* **S3 Storage Credentials (`oxf.fr.s3.<config-name>.accesskey`, `oxf.fr.s3.<config-name>.secretaccesskey`)**: Managed under **S3 Storage** alongside each named S3 configuration's `bucket`, `region`, `endpoint`, and `force-path-style` settings (see [Form Runner S3 storage](../../form-runner/feature/s3.md)).
* **Permanently restricted to the server**: All built-in operational passwords and server credentials above (as well as `oxf.crypto.*` keys) are never accessible to form formulas, HTTP services, `xxf:property()`, or `fr:secret()`.

### User-defined secrets

Under **Encryption & Secrets** → **User-Defined Secrets**, administrators can create and scope encrypted secrets—globally, or for a specific application or form selected in the left sidebar (and optionally scoped to [property profiles](../properties/property-profiles.md)):

* Named with a short identifier such as `crm-token` or `erp-password` (letters, digits, `-`, or `_`).
* Retrieved on the server using [`fr:secret('crm-token')`](../../xforms/xpath/extension-form-runner.md#frsecret) according to the configured **Form Access** policy below (or set to **Disabled** to temporarily turn off a secret, revoke an inherited secret for a specific application or form, or reserve it for custom server-side JVM code).

{% hint style="warning" %}
To prevent accidental plain-text storage, the **Custom Properties** tab rejects unencrypted properties whose names contain sensitive terms (such as `password`, `credential`, `api-key`, `accesskey`, `private-key`, or `oxf.fr.secret.*`), and arbitrary regular properties cannot be encrypted. Manage user-defined integration secrets in **Encryption & Secrets**, and built-in server credentials in their dedicated Configuration UI settings or in `properties-local.xml`.
{% endhint %}

### Form access policies and outbound URL restrictions

While the application, form, and profile scope determines **which forms** a secret applies to, **Form Access** controls **where** that secret may be used:

| Form Access | Where It Can Be Used | Where It Is Blocked | Typical Use Case |
| :--- | :--- | :--- | :--- |
| **HTTP Services only** *(default; recommended for integrations)* | `fr:secret('<name>')` **only** when evaluating HTTP authentication credentials or request headers of a server-side outbound `http://` or `https://` service call matching **Allowed URL Prefixes** | Non-matching destination URLs, form formulas (calculated values, validations, visibility), displayed fields, saved form data, browser redirects, `xxf:property()`, offline forms, logs | REST API `Bearer` tokens, HTTP Basic passwords, webhook API keys |
| **Form XPath** | `fr:secret('<name>')` in any server-side XPath expression or action formula within a matching application, form, and profile | `xxf:property()`, browser and offline form definitions, logs | Custom server-side payload signing or non-header formulas |
| **Disabled** | Not accessible to forms (only readable directly from the server-side JVM `PropertySet` as `oxf.fr.secret.<name>.<app>.<form>`) | `fr:secret()`, `xxf:property()`, all form formulas, HTTP services, processes, offline forms, logs | Temporarily disabling a secret in place, revoking an inherited secret for a specific app/form scope, or custom JVM extensions |

When **HTTP Services only** is selected, we strongly recommend specifying **Allowed URL Prefixes**—one or more `http://` or `https://` URL prefixes (for example, `https://api.crm.acme.com/v1/`). Orbeon Forms will only resolve `fr:secret()` when the outbound HTTP request targets one of those prefixes, preventing a form author in scope from sending the credential to any other host or path.

### Using secrets in Form Builder and Form Runner

Once an administrator has created a user-defined secret (for example, `crm-token` or `crm-password`), form authors and administrators can reference it by name without ever seeing its value:

* **Form Runner [`send()`](../../form-runner/advanced/buttons-and-processes/actions-form-runner-send.md) process headers** *(works with **HTTP Services only**)*:
  * In the Process Editor (in Form Builder or `/fr/orbeon/configuration`), add the `headers` parameter on a **Send HTTP** (`send`) step, enter the header name (such as `Authorization` or `X-Api-Key`), choose **Secret**, pick or enter the secret name (such as `crm-token`), and select **Raw value** or **Bearer token** (`Bearer <secret>`).
  * Or directly in a process definition:

    ```xml
    <property as="xs:string" name="oxf.fr.detail.process.send.acme.order">
        send(
            uri     = "https://api.crm.acme.com/v1/orders",
            method  = "POST",
            content = "xml",
            headers = "Authorization: Bearer {fr:secret('crm-token')}"
        )
    </property>
    ```

* **Form Builder [HTTP Services](../../form-builder/http-services.md) — HTTP Headers and HTTP Basic Authentication** *(works with **HTTP Services only**)*:
  * In the HTTP Service Editor → **Definition** → **HTTP Headers**, add a header (such as `Authorization` or `X-Api-Key`), select **Secret** under **Default Value**, pick or enter the secret name (such as `crm-token`), and choose **Raw value** or **Bearer token** (`Bearer <secret>`).
  * In the HTTP Service Editor → **Advanced** tab, enable **HTTP Authentication**, select **Secret** under **Password**, and pick or enter the secret name (such as `crm-password`).
  * Clicking **Test** inside the HTTP Service Editor resolves secrets in scope for the edited form's application and form name (provided your user has Form Builder permissions for that application and form), while still enforcing **Allowed URL Prefixes**.

* **Form Builder [Actions](../../form-builder/actions.md#setting-http-headers) — `Call Service` HTTP headers** *(works with **HTTP Services only**)*: in the Action Editor, add a parameter on a **Call Service** step, select **Secret** in the first dropdown, choose or enter the secret name (with **Raw value** or **Bearer token**), and pick the target HTTP header. (You can also select **Formula** to write a custom header expression calling `fr:secret('crm-token')`.)

For complete details on `fr:secret()`, see [XPath Form Runner functions — `fr:secret()`](../../xforms/xpath/extension-form-runner.md#frsecret).

---

## Defining secrets in property files

If you manage configuration exclusively in files (Step 1) rather than through `/fr/orbeon/configuration`, you can still define integration secrets for `fr:secret()` in `properties-local.xml` using the `oxf.fr.secret.<name>.<app>.<form>` naming convention and the `fr:secret-access` (`none`, `service`, or `xpath`) and `fr:secret-allowed-urls` attributes in the `http://orbeon.org/oxf/xml/form-runner` namespace:

```xml
<properties
    xmlns:xs="http://www.w3.org/2001/XMLSchema"
    xmlns:fr="http://orbeon.org/oxf/xml/form-runner">

    <property
        as="xs:string"
        name="oxf.fr.secret.crm-token.acme.*"
        fr:secret-access="service"
        fr:secret-allowed-urls="https://api.crm.acme.com/v1/"
        value="PLAIN_TEXT_SECRET_ON_DISK"/>

</properties>
```

## Security and technical details

For security reviews and compliance audits, database-backed configuration secrets implement the following controls:

* **Authenticated encryption and key derivation**:
  * Each secret saved in `/fr/orbeon/configuration` is encrypted individually using `PBKDF2WithHmacSHA256` (with a fresh 16-byte random salt per encryption and a configurable iteration count via [`oxf.crypto.kdf.iterations`](../properties/general.md#oxf.crypto.kdf.iterations), `310000` by default) and `AES-256-GCM` (`AES/GCM/NoPadding`) through standard Java Cryptography Architecture (JCA) APIs.
  * Fully compatible with strict [FIPS 140-3](fips.md) JCA providers (such as `BCFIPS` in `approved_only` mode).
  * Each encrypted entry carries a non-secret 8-hex-character key identifier derived via `HmacSHA256` from the root key, allowing Orbeon Forms to select the matching active or fallback root key during rotation without trial decryption across unrelated keys.
* **Database tamper and privilege-escalation protection**:
  * The property name, access policy (`fr:secret-access`), and canonicalized allowed URL prefixes (`fr:secret-allowed-urls`) are cryptographically bound into the `AES-256-GCM` Additional Authenticated Data (AAD).
  * Modifying a database row directly—such as copying an encrypted value to another property name, escalating `Disabled` or `HTTP Services only` to `Form XPath`, or widening `fr:secret-allowed-urls`—causes `AES-256-GCM` authentication to fail and the secret to be rejected.
  * When an administrator updates a secret's scope, access policy, or allowed URL prefixes in `/fr/orbeon/configuration`, Orbeon Forms unwraps and re-encrypts the secret on the server under the updated policy AAD without requiring the secret to be re-entered.
  * Database-backed configuration rejects `oxf.crypto.*` boot properties, arbitrary regular properties marked `encrypted="true"`, and unencrypted properties whose names match sensitive patterns (`password`, `credential`, `api-key`, `accesskey`, `secretaccesskey`, `private-key`, `oxf.fr.secret.*`).
* **Strict outbound URL-prefix matching**:
  * For **HTTP Services only** secrets with **Allowed URL Prefixes**, Orbeon Forms validates that the target URL uses `http` or `https` and matches the configured scheme, host, effective port, and normalized path segment boundary, rejecting percent-encoded path traversal sequences (such as `%2e`, `%2f`, or `%5c`).
* **Browser, offline, and log isolation**:
  * Sensitive and encrypted properties are never returned by `xxf:property()` or `xxf:properties-starts-with()`, never included in browser or offline form definitions, and always masked as `xxxxxxxx` in debug logs.

## See also

* [General configuration properties — Encryption properties](../properties/general.md#encryption-properties)
* [XPath Form Runner functions — `fr:secret()`](../../xforms/xpath/extension-form-runner.md#frsecret)
* [Field-level encryption](../../form-builder/field-level-encryption.md)
* [Token-based permissions](../../form-runner/access-control/tokens.md)
* [Property provider API](../../form-runner/api/other/property-provider.md)
* [FIPS 140-3 compliance](fips.md)
* [Security checklist](security-checklist.md)
