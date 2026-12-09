# Encrypted configuration secrets and KEK rotation

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

When managing configuration through the **Configuration** web UI (`/fr/orbeon/configuration`), Orbeon Forms stores overridden settings in the relational database. To ensure sensitive credentials—such as field-level encryption passwords, access token passwords, SMTP or S3 passwords, and REST API tokens—are never stored in cleartext in the database, Orbeon Forms encrypts every secret at rest using a root **Key Encryption Key (KEK)**.

You can adopt secret management progressively without deploying external infrastructure upfront:

1. **Step 1 — File-based baseline (`properties-local.xml`):** Keep operational passwords in `WEB-INF/resources/config/properties-local.xml` on the server filesystem with restricted OS file permissions. No database-stored secrets are required.
2. **Step 2 — Database-encrypted secrets with a local KEK:** Configure a single root KEK outside the database (via an environment variable or `properties-local.xml`), and manage operational passwords, server credentials, and form integration secrets through `/fr/orbeon/configuration`.
3. **Step 3 — Container / secret-manager file mounts or custom providers:** Inject the root KEK from a mounted secret file (`ORBEON_CRYPTO_CONFIGURATION_PASSWORD_FILE`—supported out of the box with Docker Secrets, Kubernetes `Secret` volumes, and HashiCorp Vault / AWS / Azure / GCP CSI Secrets Store drivers) so no secret appears in `properties-local.xml` or process environment variables, or fetch secrets dynamically using the [Property provider API](../../form-runner/api/other/property-provider.md).

## Key architecture: KEK vs. operational passwords

Orbeon Forms separates the root **Key Encryption Key (KEK)** that protects configuration secrets in the database from the operational passwords and tokens used at runtime:

| Key / Secret | Configuration | Where Stored | What Rotating It Affects |
| :--- | :--- | :--- | :--- |
| **Configuration KEK** | `oxf.crypto.configuration.password` *(or `ORBEON_CRYPTO_CONFIGURATION_PASSWORD[_FILE]`)* | Boot-only (mounted file, environment variable, or `properties-local.xml`; **never** in the database) | Re-encrypts configuration secrets in `/fr/orbeon/configuration` in one click (**no** form data or attachments need to be re-encrypted) |
| **Field-level encryption password** | [`oxf.fr.field-encryption.password`](../../form-builder/field-level-encryption.md) | `properties-local.xml` or encrypted in `/fr/orbeon/configuration` | Requires configuring `.read-fallback` and running [bulk re-encryption](../../form-runner/feature/forms-admin-page.md#re-encryption) on `/fr/admin` across forms with encrypted fields or attachments |
| **Access token password** | [`oxf.fr.access-token.password`](../../form-runner/access-control/tokens.md) | `properties-local.xml` or encrypted in `/fr/orbeon/configuration` | Immediately revokes unexpired `?fr-access-token=...` links; does not affect stored form data |
| **General crypto password** | [`oxf.crypto.password`](../properties/general.md#oxf.crypto.password) | Boot-only (mounted file, environment variable, or `properties-local.xml`; **never** in the database) | Invalidates active in-flight browser sessions and transient runtime tokens; also acts as the fallback KEK when no dedicated configuration KEK is set |
| **Integration & server secrets** | Managed in `/fr/orbeon/configuration` → **Encryption & Secrets** (or `properties-local.xml`) | Encrypted in `/fr/orbeon/configuration` (or plain text in `properties-local.xml`) | Takes effect immediately for subsequent service calls or server operations |

## Configuring the Key Encryption Key (KEK)

### Resolution precedence

Orbeon Forms resolves the active KEK from boot sources in the following order of precedence (highest to lowest):

1. **`ORBEON_CRYPTO_CONFIGURATION_PASSWORD_FILE`**: Path to a UTF-8 file containing the KEK (for example, `/run/secrets/orbeon_kek`; surrounding whitespace and trailing newlines added by secret mounts or editors are trimmed automatically). Recommended for containers and secret-manager volume mounts.
2. **`ORBEON_CRYPTO_CONFIGURATION_PASSWORD`**: Environment variable containing the KEK.
3. **`oxf.crypto.configuration.password`**: Property in `properties-local.xml`:

    ```xml
    <property
        as="xs:string"
        name="oxf.crypto.configuration.password"
        value="SET A STRONG RANDOM KEK"/>
    ```

4. **Automatic fallback to the general crypto password**: If none of the three dedicated configuration KEK sources above is set, Orbeon Forms falls back to `ORBEON_CRYPTO_PASSWORD_FILE`, then `ORBEON_CRYPTO_PASSWORD`, and finally `oxf.crypto.password` in `properties-local.xml`.

{% hint style="info" %}
We recommend setting a dedicated `ORBEON_CRYPTO_CONFIGURATION_PASSWORD_FILE` (or `oxf.crypto.configuration.password`) separate from `oxf.crypto.password` so you can rotate session/runtime keys and configuration KEKs on independent schedules. If you start with `oxf.crypto.password` and later configure a dedicated configuration KEK, Orbeon Forms automatically retains `oxf.crypto.password` as a fallback KEK so existing database secrets remain readable until you re-encrypt them.
{% endhint %}

### Password strength and FIPS 140-3 requirements

* When [`oxf.crypto.check-password-strength`](../properties/general.md#oxf.crypto.check-password-strength) is `true` (the default), Orbeon Forms validates the strength of configured KEKs and operational passwords.
* When [`oxf.crypto.fips-mode`](fips.md) is `true`, all configured KEKs (including `.read-fallback` KEKs) and operational passwords must be at least **15 UTF-8 bytes (120 bits)**.
* All `oxf.crypto.*` properties (and the deprecated `oxf.xforms.password`) are boot-only and cannot be set in the database.

## Zero-downtime KEK rotation

You can rotate the configuration KEK without downtime or re-encrypting form data:

1. **Configure the new active KEK and move the previous KEK to `read-fallback`**:
   * Set the new KEK via `ORBEON_CRYPTO_CONFIGURATION_PASSWORD_FILE`, `ORBEON_CRYPTO_CONFIGURATION_PASSWORD`, or `oxf.crypto.configuration.password`.
   * Set the previous KEK via one of:
     * `ORBEON_CRYPTO_CONFIGURATION_PASSWORD_READ_FALLBACK_FILE`
     * `ORBEON_CRYPTO_CONFIGURATION_PASSWORD_READ_FALLBACK`
     * `oxf.crypto.configuration.password.read-fallback` in `properties-local.xml`

     ```xml
     <property
         as="xs:string"
         name="oxf.crypto.configuration.password"
         value="NEW_STRONG_KEK"/>
     <property
         as="xs:string"
         name="oxf.crypto.configuration.password.read-fallback"
         value="PREVIOUS_STRONG_KEK"/>
     ```

   * Restart Orbeon Forms (or save `properties-local.xml` / update the mounted `*_FILE` file in place). Existing database secrets continue to decrypt seamlessly using the fallback KEK, while any newly saved secrets use the new active KEK.
2. **Re-encrypt database secrets with the active KEK**:
   * Open `/fr/orbeon/configuration` and navigate to **Encryption & Secrets**.
   * A **KEK Rotation Pending** banner shows how many secrets are still encrypted with a fallback KEK (`Fallback KEK` badge).
   * Click **Re-encrypt Secrets with Active KEK**, then click **Save**. All database secrets are re-encrypted on the server under the new active KEK without exposing secret values to the browser.
3. **Remove the fallback KEK**:
   * Once all secrets show the `Encrypted` status badge (no `Fallback KEK` badges remain), remove the `*_READ_FALLBACK*` file, environment variable, or property.

## Managing secrets in the Configuration UI

All secret dialogs in `/fr/orbeon/configuration` are **write-only**: once saved, secret values are never displayed again or sent back to the browser.

### Field-level encryption and access token passwords

* **Field-Level Encryption (`oxf.fr.field-encryption.password`)**: Managed under **Encryption & Secrets** → **Field-Level Encryption**.
  * Provides a built-in random password generator, strength and length validation, and a confirmation checkbox reminding you to back up the password externally before saving.
  * When rotating an existing database-stored field-encryption password to a new value, the dialog can automatically move the previous encrypted password into `oxf.fr.field-encryption.password.read-fallback` so existing encrypted form data stays readable while you run [re-encryption](../../form-runner/feature/forms-admin-page.md#re-encryption) on `/fr/admin`.
  * If `oxf.fr.field-encryption.password` is currently set in `properties-local.xml` (Step 1) and you move or rotate it into `/fr/orbeon/configuration` (Step 2), keep or copy the previous password into `oxf.fr.field-encryption.password.read-fallback` if changing the password, then remove the plain-text property from `properties-local.xml` once verified.
* **Access Token Password (`oxf.fr.access-token.password`)**: Managed under **Authentication & Security** (below **Access Token Validity** and **State Token Validity**).
* **Permanently restricted to the server**: Field-level encryption passwords, access token passwords, and `oxf.crypto.*` keys are never accessible to form formulas, HTTP services, `xxf:property()`, or `fr:secret()`.

### Integration secrets and encrypted server properties

Under **Encryption & Secrets** → **Encrypted Secrets**, administrators can create and scope two kinds of encrypted secrets—globally, or for a specific application or form selected in the left sidebar (and optionally scoped to [property profiles](../properties/property-profiles.md)):

1. **Form / Integration Secret (`fr:secret`)**:
   * Named with a short identifier such as `crm-token` or `erp-password` (letters, digits, `-`, or `_`).
   * Retrieved on the server using [`fr:secret('crm-token')`](../../xforms/xpath/extension-form-runner.md#frsecret) according to the configured **Form Access** policy below.
2. **Encrypted Server Property (`oxf.*`)**:
   * Encrypts any sensitive server-side Orbeon Forms property (such as `oxf.fr.email.smtp.credentials.password.*.*` or S3 credentials).
   * Always locked to **Server only** access.

{% hint style="warning" %}
To prevent accidental plain-text storage, the **Custom Properties** tab rejects unencrypted properties whose names contain sensitive terms (such as `password`, `secret`, `token`, or `api-key`). Always add sensitive properties through **Encryption & Secrets**.
{% endhint %}

### Form access policies and outbound URL restrictions

While the application, form, and profile scope determines **which forms** a secret applies to, **Form Access** controls **where** that secret may be used:

| Form Access | Where It Can Be Used | Where It Is Blocked | Typical Use Case |
| :--- | :--- | :--- | :--- |
| **Server only** *(default)* | Orbeon Forms built-in server features (such as email/SMTP, S3, field-level encryption, and access tokens) | `fr:secret()`, `xxf:property()`, all form formulas, HTTP services, processes, offline forms, logs | Operational passwords, SMTP passwords, S3 credentials |
| **HTTP Services only** *(recommended for integrations)* | `fr:secret('<name>')` **only** when evaluating HTTP authentication credentials or request headers of a server-side outbound `http://` or `https://` service call matching **Allowed URL Prefixes** | Non-matching destination URLs, form formulas (calculated values, validations, visibility), displayed fields, saved form data, browser redirects, `xxf:property()`, offline forms, logs | REST API `Bearer` tokens, HTTP Basic passwords, webhook API keys |
| **Form XPath** | `fr:secret('<name>')` in any server-side XPath expression or action formula within a matching application, form, and profile | `xxf:property()`, browser and offline form definitions, logs | Custom server-side payload signing or dynamic header formulas in Form Builder actions |

When **HTTP Services only** is selected, we strongly recommend specifying **Allowed URL Prefixes**—one or more `http://` or `https://` URL prefixes (for example, `https://api.crm.acme.com/v1/`). Orbeon Forms will only resolve `fr:secret()` when the outbound HTTP request targets one of those prefixes, preventing a form author in scope from sending the credential to any other host or path.

### Using secrets in Form Builder and Form Runner

Once an administrator has created a **Form / Integration Secret** (for example, `crm-token` or `crm-password`), form authors and administrators can reference it by name without ever seeing its value:

* **Form Runner [`send()`](../../form-runner/advanced/buttons-and-processes/actions-form-runner-send.md) process headers** *(works with **HTTP Services only**)*:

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

* **Form Builder [HTTP Services](../../form-builder/http-services.md) — HTTP Basic Authentication** *(works with **HTTP Services only**)*: in the HTTP Service Editor → **Advanced** tab, enable **HTTP Authentication** and set **Password** to:

    ```text
    {fr:secret('crm-password')}
    ```

* **Form Builder Actions — Dynamic HTTP header formula** *(currently requires **Form XPath** access)*: in the Action Editor, add a **Call Service** parameter with **Formula** set to `fr:secret('crm-token')` (or `concat('Bearer ', fr:secret('crm-token'))`) targeting the service header.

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
  * Each encrypted entry carries a non-secret 8-hex-character key identifier derived via `HmacSHA256` from the KEK, allowing Orbeon Forms to select the matching active or fallback KEK during rotation without trial decryption across unrelated keys.
* **Database tamper and privilege-escalation protection**:
  * The property name, access policy (`fr:secret-access`), and canonicalized allowed URL prefixes (`fr:secret-allowed-urls`) are cryptographically bound into the `AES-256-GCM` Additional Authenticated Data (AAD).
  * Modifying a database row directly—such as copying an encrypted value to another property name, escalating `Server only` or `HTTP Services only` to `Form XPath`, or widening `fr:secret-allowed-urls`—causes `AES-256-GCM` authentication to fail and the secret to be rejected.
  * When an administrator updates a secret's scope, access policy, or allowed URL prefixes in `/fr/orbeon/configuration`, Orbeon Forms unwraps and re-encrypts the secret on the server under the updated policy AAD without requiring the secret to be re-entered.
  * Database-backed configuration rejects `oxf.crypto.*` boot properties as well as unencrypted properties whose names match sensitive patterns (`password`, `secret`, `token`, `api-key`, `credential`, `oxf.fr.secret.*`).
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
