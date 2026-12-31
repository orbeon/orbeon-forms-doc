# General configuration properties

## Default values

For the latest default values of general properties, see [`properties-base.xml`](https://github.com/orbeon/orbeon-forms/blob/master/src/main/resources/config/properties-base.xml).

## XML entity expansion

For security reasons, Orbeon Forms disables XML _external_ entities. Other entities are enabled, but subject to a limit. This limit is set to 100,000 entity expansions.

[\[SINCE Orbeon Forms 2023.1.1\]](../../release-notes/orbeon-forms-2023.1.1.md)

Orbeon Forms has a new global setting to control (internal) XML entity expansion. Previously, XML entity expansion, including character entities, was enabled but subject to a limit. Since this version, you can configure XML entity expansion. By default, for security reasons, and since entities are rarely used, this is set to 0. To restore the previous behavior, set this property to a positive number:

```xml
<property
    as="xs:integer"
    name="oxf.xml-parsing.entity-expansion-limit"
    value="0"/>
```

## URL rewriting

### oxf.url-rewriting.service.base-uri

|               |                                                               |
| ------------- | ------------------------------------------------------------- |
| Name          | `oxf.url-rewriting.service.base-uri`                          |
| Purpose       | specify the base URL for rewriting some internal service URLs |
| Type          | `xs:anyURI`                                                   |
| Default Value | Empty. Rewriting is done against the incoming request.        |

Usually Orbeon Forms uses the host, port, and context name as seen by the browser, such as:

```
http://www.mycompany.com/orbeon
```

to infer how to reach itself when calling some service URLs (see below for which URLs apply depending on the Orbeon\
Forms version). But in some cases, Orbeon Forms cannot reach itself this way and an explicit base URL must be\
specified with this property.

Such cases include:

* accessing the server through different host names (like `https://foo/orbeon` and `https://bar/orbeon` reaching the same Orbeon Forms instance)
* accessing the embedded eXist database (for demo purposes) when the request goes through a reverse proxy
  * NOTE: The eXist database is removed [\[SINCE Orbeon Forms 2023.1\]](../../release-notes/orbeon-forms-2023.1.md).

When you are in such configurations, please make sure to set `oxf.url-rewriting.service.base-uri` to point to the local\
servlet container instance, for example:

```xml
<property
    as="xs:anyURI"  
    name="oxf.url-rewriting.service.base-uri"              
    value="http://localhost:8080/orbeon"/>
```

#### Orbeon Forms 4.7 and newer

Since Orbeon Forms 4.7, this property is only used for the following:

* access to the embedded eXist database
* access to custom services located in the Orbeon web app (there are none by default)

You _don't need_ to set this property if:

* you do not use the embedded eXist or custom services
* or you use the embedded eXist database or a custom service and
  * you are running your servlet container on a local computer for testing or deployment
  * or your external server name and port are accessible from the servlet container

When things don't work out of the box, typically when the network setup contains a front-end web server and/or prevents\
a network connection from the servlet container to itself, setting it to the following is usually enough:

```xml
<property
    as="xs:anyURI"
    name="oxf.url-rewriting.service.base-uri"
    value="http://localhost:8080/orbeon"/>
```

Make sure to adjust the port and prefix as needed.

#### Orbeon Forms 4.6.x and earlier

Up to and including Orbeon Forms 4.6.x, this property was used for all service calls, including calls to internal\
services used by Form Runner and Form Builder, such as loading i18n resources and accessing the persistence\
implementation.

With 4.6.x and earlier, you _don't need_ to set this property if:

* you are running your servlet container on a local computer for testing or deployment
* or your external server name and port are accessible from the servlet container

When things don't work out of the box, typically when the network setup contains a front-end web server and/or prevents\
a network connection from the servlet container to itself, setting it to the following is usually enough:

```xml
<property
    as="xs:anyURI"
    name="oxf.url-rewriting.service.base-uri"
    value="http://localhost:8080/orbeon"/>
```

Make sure to adjust the port and prefix as needed.

## Encryption properties

### oxf.crypto.password

This property is used to create a private key used for encryption. You must change the default value of the password, even though a random seed is used.

```xml
<property
  as="xs:string"
  name="oxf.crypto.password"
  value="CHANGE THIS PASSWORD"/>
```

As of [Orbeon Forms 2021.1](../../release-notes/orbeon-forms-2021.1.md), this property is used for:

* [Field-level encryption](../../form-builder/field-level-encryption.md) *(until [Orbeon Forms 2022.1](../../release-notes/orbeon-forms-2022.1.md); since [Orbeon Forms 2023.1](../../release-notes/orbeon-forms-2023.1.md), [`oxf.fr.field-encryption.password`](../../form-builder/field-level-encryption.md) is used instead)*
* [Orbeon Forms version encryption](../advanced/javascript-css-assets.md#oxf.xforms.resources.encode-version) for cached assets URLs
  * if `oxf.xforms.resources.encode-version` is `true`, which is the default
* [Upload events encryption](https://github.com/orbeon/orbeon-forms/issues/4624)
* [Hashes for the `metadata` format](../../form-runner/advanced/buttons-and-processes/actions-form-runner-send.md#sending-form-metadata)
* Hashing internal upload URLs to protect against tampering
* Form data encryption for the ["Test PDF"](../../form-builder/pdf-test.md) feature
  * SINCE [Orbeon Forms 2021.1](../../release-notes/orbeon-forms-2021.1.md)
* The [XForms `hmac()` function](https://www.w3.org/TR/xforms11/#fn-hmac)
* Fallback root key for [encrypted database configuration secrets](../advanced/secrets.md) when [`oxf.crypto.root.key`](#oxf.crypto.root.key) is not set
  * [\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

The following uses are considered legacy and not in use by default in Orbeon Forms anymore:

* The `$instance` URL parameter encryption
* Form static/dynamic state with client state handling encryption

_NOTE: If the backwards compatibility property `oxf.xforms.password` is defined, then it is used first. However, it is deprecated, and we advise not using it as support might be removed in a future Orbeon Forms version._

[\[SINCE Orbeon Forms 2023.1\]](../../release-notes/orbeon-forms-2023.1.md)

Orbeon Forms will cause an error when starting if the default value for `oxf.crypto.password` is used. This is to prevent you from using the default value in production.

In addition, a password strength checker will also cause an error if the password is too weak. Ideally, use a randomly-generated strong password.

### oxf.crypto.root.key

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

This boot-only property sets the dedicated root key used to encrypt and decrypt secrets stored in database-backed configuration (`/fr/orbeon/configuration`), using `PBKDF2WithHmacSHA256` and `AES-256-GCM`.

```xml
<property
    as="xs:string"
    name="oxf.crypto.root.key"
    value="SET A STRONG RANDOM ROOT KEY"/>
```

Instead of storing the root key in `properties-local.xml`, you can supply it via a mounted secret file or an environment variable (checked in order of precedence):

1. `ORBEON_CRYPTO_ROOT_KEY_FILE` (path to a UTF-8 file; surrounding whitespace and trailing newlines stripped)
2. `ORBEON_CRYPTO_ROOT_KEY`
3. `oxf.crypto.root.key` in `properties-local.xml`

If none of these is set, Orbeon Forms falls back to [`oxf.crypto.password`](#oxf.crypto.password) in `properties-local.xml`.

For zero-downtime root key rotation, set `oxf.crypto.root.key.read-fallback` (or `ORBEON_CRYPTO_ROOT_KEY_READ_FALLBACK_FILE` / `ORBEON_CRYPTO_ROOT_KEY_READ_FALLBACK`) to the previous root key while re-encrypting database secrets in `/fr/orbeon/configuration`.

All `oxf.crypto.*` properties are boot-only and cannot be overridden in database-backed configuration. For full details, see [Encrypted configuration secrets and root key rotation](../advanced/secrets.md).

### oxf.crypto.check-password-strength

[\[SINCE Orbeon Forms 2023.1\]](../../release-notes/orbeon-forms-2023.1.md)

This property enables or disables the password strength checker. The default is `true` and enables the checker.

```xml
<property
    as="xs:boolean"
    name="oxf.crypto.check-password-strength"
    value="true"/>
```

When this is set to `true`, passwords are checked upon first use for strength. This is a baseline check only. In any case, you should use strong passwords and keep them secret, especially for production use.

The following passwords are checked:

* [`oxf.crypto.password`](general.md#oxf.crypto.password)
* [`oxf.crypto.root.key`](general.md#oxf.crypto.root.key) [\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)
* [`oxf.fr.access-token.password`](../../form-runner/access-control/tokens.md)
* [`oxf.fr.field-encryption.password`](../../form-builder/field-level-encryption.md)

### oxf.crypto.fips-mode

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

Enables strict FIPS 140-3 (and legacy FIPS 140-2) cryptographic enforcement (`false` by default). When `true`, Orbeon Forms uses `PBKDF2WithHmacSHA256` and `AES-256-GCM` across runtime and persistent encryption, prefers `BCFIPS` when registered, and requires all configured cryptographic passwords and root keys to be at least **15 UTF-8 bytes (120 bits)**.

```xml
<property
    as="xs:boolean"
    name="oxf.crypto.fips-mode"
    value="false"/>
```

See [FIPS 140-3 compliance](../advanced/fips.md) for full configuration and migration instructions.

### oxf.crypto.preferred-provider

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

Optional JCA security provider name (for example, `BCFIPS`) preferred for cryptographic operations (`Cipher`, `SecretKeyFactory`, `MessageDigest`, `Mac`, `KeyFactory`, `Signature`, and `KeyPairGenerator`). When `oxf.crypto.fips-mode` is `true` and `BCFIPS` is registered in the JVM, `BCFIPS` is preferred automatically.

```xml
<property
    as="xs:string"
    name="oxf.crypto.preferred-provider"
    value="BCFIPS"/>
```

### oxf.crypto.kdf.iterations

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

Specifies the `PBKDF2WithHmacSHA256` iteration count used when encrypting field-level data, tokens, and database-stored configuration secrets (`310000` by default). Existing encrypted values record the iteration count used when they were encrypted, so changing this property does not break decryption of previously stored values.

```xml
<property
    as="xs:integer"
    name="oxf.crypto.kdf.iterations"
    value="310000"/>
```

### oxf.crypto.key-length

This property specifies the length of the AES encryption key. The default is 128 bits.

```xml
<property
  as="xs:integer"
  name="oxf.crypto.key-length"
  value="128"/>
```

Higher strength encryption is usually not enabled by default in the JVM. See [Java Cryptography Extension (JCE) Unlimited Strength Jurisdiction Policy Files](http://www.oracle.com/technetwork/java/javase/downloads/jce-6-download-429243.html). When higher strength encryption is available, this value can be changed to 256, for example.

### oxf.crypto.hash-algorithm

This property specifies the default hash algorithm. The default is:

* Until [Orbeon Forms 2022.1.2](../../release-notes/orbeon-forms-2022.1.2.md): `SHA1`
* Since [Orbeon Forms 2022.1.3](../../release-notes/orbeon-forms-2022.1.3.md) and 2023.1: `SHA-256`

```xml
<property
  as="xs:string"
  name="oxf.crypto.hash-algorithm"
  value="SHA-256"/>
```

Not all encryption strengths are enabled by default in the JVM. See [Java Cryptography Extension (JCE) Unlimited Strength Jurisdiction Policy Files](http://www.oracle.com/technetwork/java/javase/downloads/jce-6-download-429243.html).

Orbeon Forms uses hash algorithms in at least the following cases:

* to encode random identifiers, such as document ids in Form Runner
* for internal caching purposes
* XForms
  * keys for client-side scripts
  * keys for aggregated JavaScript and CSS resources
  * keys for dynamic xf:output resources
  * HMAC for server-side uploaded files

## Global properties

### oxf.cache.size

|               |                                               |
| ------------- | --------------------------------------------- |
| Name          | `oxf.cache.size`                              |
| Purpose       | set the size of the Orbeon Forms object cache |
| Type          | `xs:integer`                                  |
| Default Value | 1000                                          |

Orbeon Forms uses an efficient caching system. Orbeon Forms automatically determines what can be cached and when to expire objects. This size is reasonable for most applications. A bigger cache tends to make the application faster, but it uses more memory. To tune the cache size, see the suggestions in the [Performance and Tuning](http://wiki.orbeon.com/forms/doc/developer-guide/admin/performance-tuning) section.

### oxf.xpath.environment-variable.enabled

[\[DEPRECATED SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

Starting with [Orbeon Forms 2026.1](../../release-notes/orbeon-forms-2026.1.md), access to the [`environment-variable()` function](../../xforms/xpath/standard-functions.md#environment-variable) is controlled through [Allowed XPath functions](form-runner-allowed-functions.md) rather than this global property:

- **In Form Runner user forms:** `fn:environment-variable()` is disallowed by default. To expose an API key or integration secret to HTTP services or formulas, define an encrypted secret and retrieve it with [`fr:secret()`](../../xforms/xpath/extension-form-runner.md#frsecret) (see [Encrypted configuration secrets and root key rotation](../advanced/secrets.md)). If a specific form needs to read a non-sensitive environment variable directly, allow `+fn:environment-variable` for that form via [`oxf.fr.detail.formula.allowed-functions.<app>.<form>`](form-runner-allowed-functions.md) (no `oxf.xpath.environment-variable.enabled` property is required).
- **In server-side configurations and developer files:** `environment-variable()` is available by default in `properties-local.xml` attribute value templates (where supported, such as attachment directories and S3 configurations), XPL pipelines, XSLT stylesheets, and standalone XForms (unless restricted via [`oxf.xforms.allowed-functions`](xforms.md#allowed-xpath-functions)).
- **Cryptographic environment variables:** Environment variables starting with `ORBEON_CRYPTO_` are always blocked and return an empty sequence.

For backward compatibility, if `oxf.xpath.environment-variable.enabled` is explicitly set to `false` in `properties-local.xml`, Orbeon Forms logs a deprecation warning and disables `environment-variable()` outside `properties-local.xml` attribute value templates.

### oxf.cache.xpath.size

|               |                                              |
| ------------- | -------------------------------------------- |
| Name          | `oxf.cache.xpath.size`                       |
| Purpose       | set the size of the Orbeon Forms XPath cache |
| Type          | `xs:integer`                                 |
| Default Value | 5000                                         |

This property configures the maximum number of compiled XPath expressions to keep in the XPath cache. To tune the cache size, see the suggestions in the [Performance and Tuning](http://wiki.orbeon.com/forms/doc/developer-guide/admin/performance-tuning) section.

_NOTE: A profiler run shows that 2000 cache entries take, for fairly typical XPath expressions, about 5 MB of memory._

### Showing the Orbeon Forms version number

\[SINCE Orbeon Forms 4.6.1]

This property controls whether Orbeon Forms outputs its version number to the client web browser:

* at the bottom of pages, in particular with Form Runner
* in the `<xh:meta name="generator" content="…">` element
* in combined JavaScript and CSS resource files built by the XForms engine

```xml
<property
  as="xs:boolean"
  name="oxf.show-version"
  value="false"/>
```

Default:

* `prod` mode: `false`
* `dev` mode: `true`

### XSLT output location mode

During development, the following XSLT transformer configuration helps with line number errors. The following values are allowed:

* `none`: no XSLT output line number information provided. This is recommended for deployment.
* `dumb`: minimal XSLT output line number information provided.
* `smart`: maximal XSLT output line number information provided. This is recommended for development.

```xml
<property
    as="xs:string"
    processor-name="oxf:builtin-saxon"
    name="location-mode"
    value="none"/>

<property
    as="xs:string"
    processor-name="oxf:unsafe-builtin-saxon"
    name="location-mode"
    value="none"/>
```

Default:

* `prod` mode: `none`
* `dev` mode: `smart`

## HTTP Server

### Errors and exceptions

The following property specifies whether the server is allowed to send detailed error and exception messages to the browser:

```xml
<property
    as="xs:boolean"
    name="oxf.http.exceptions"
    value="false"/>
```

Default:

* `prod` mode: exceptions are not sent to the browser
* `dev` mode: exceptions are sent to the browser

### Caching

[\[SINCE Orbeon Forms 2024.1\]](../../release-notes/orbeon-forms-2024.1.md) The `oxf.http.service.cache-headers` property is new in [Orbeon Forms 2024.1](../../release-notes/orbeon-forms-2024.1.md). The `oxf.http.page.cache-headers` property existed previously but was not publicly documented.

Orbeon Forms allows you to control the value of the `Cache-Control` HTTP caching header it sets in HTTP responses. For pages, i.e. the HTML sent to the browsers for your forms, the default value allows browsers to cache the page but requires the browser to revalidate the cached content with the server. For services, like APIs provided by Form Runner, caching is disabled. You can change these defaults with the following properties.

```xml
<property as="xs:string"  name="oxf.http.page.cache-headers">
    Cache-Control: private, max-age=0; Pragma:
</property>
<property as="xs:string"  name="oxf.http.service.cache-headers">
    Cache-Control: no-store
</property>
```

## HTTP Client

See [HTTP client configuration properties](properties-general-http-client.md).

## Epilogue and theme properties

### oxf.epilogue.theme

|               |                                  |
| ------------- | -------------------------------- |
| Name          | `oxf.epilogue.theme`             |
| Purpose       | specifies the theme stylesheet   |
| Type          | `xs:anyURI`                      |
| Default Value | `oxf:/config/theme-examples.xsl` |

This can be overridden for a given app by placing a file `theme.xsl` inside the app directory.

### oxf.epilogue.theme.embeddable

|               |                                                                                   |
| ------------- | --------------------------------------------------------------------------------- |
| Name          | `oxf.epilogue.theme.embeddable`                                                   |
| Purpose       | specifies the theme stylesheet to use when within a portlet or in embeddable mode |
| Type          | `xs:anyURI`                                                                       |
| Default Value | `oxf:/config/theme-portlet-examples.xsl`                                          |

This can be overridden for a given app by placing a file `theme-embeddable.xsl` inside the app directory.

### oxf.epilogue.theme.renderer

|               |                                                                                                                       |
| ------------- | --------------------------------------------------------------------------------------------------------------------- |
| Name          | `oxf.epilogue.theme.renderer`                                                                                         |
| Purpose       | specifies the theme stylesheet to use when using the XForms filter, whether in integrated or separate deployment mode |
| Type          | `xs:anyURI`                                                                                                           |
| Default Value | `oxf:/config/theme-plain.xsl`                                                                                         |

### oxf.epilogue.theme.error

|               |                                                         |
| ------------- | ------------------------------------------------------- |
| Name          | `oxf.epilogue.theme.error`                              |
| Purpose       | specifies the theme stylesheet to use on the error page |
| Type          | `xs:anyURI`                                             |
| Default Value | `oxf:/config/theme-error.xsl`                           |

### oxf.epilogue.use-theme

|               |                                            |
| ------------- | ------------------------------------------ |
| Name          | `oxf.epilogue.use-theme`                   |
| Purpose       | whether a theme stylesheet must be applied |
| Type          | `xs:boolean`                               |
| Default Value | `true`                                     |

### oxf.epilogue.output-xhtml

|               |                                               |
| ------------- | --------------------------------------------- |
| Name          | `oxf.epilogue.output-xhtml`                   |
| Purpose       | whether to output XHTML to the browser or not |
| Type          | `xs:boolean`                                  |
| Default Value | `false`                                       |

### oxf.epilogue.renderer-rewrite

|               |                                                                           |
| ------------- | ------------------------------------------------------------------------- |
| Name          | `oxf.epilogue.renderer-rewrite`                                           |
| Purpose       | whether the XForms renderer used in separate deployment must rewrite URLs |
| Type          | `xs:boolean`                                                              |
| Default Value | `false`                                                                   |

### oxf.epilogue.process-svg

|               |                                                             |
| ------------- | ----------------------------------------------------------- |
| Name          | `oxf.epilogue.process-svg`                                  |
| Purpose       | whether SVG content must be converted server-side to images |
| Type          | `xs:boolean`                                                |
| Default Value | `true`                                                      |

## Email processor properties

### Global SMTP host

Configure the SMTP host for all email processors. This global property can be overridden by local processor configurations.

```xml
<property
    as="xs:string"
    processor-name="oxf:email"
    name="smtp-host"
    value="mail.example.org"/>
```

### Global SMTP port

Configure the SMTP port for all email processors. This global property can be overridden by local processor configurations.

```xml
<property
    as="xs:string"
    processor-name="oxf:email"
    name="smtp-port"
    value="25"/>
```

### Global SMTP username

Configure the SMTP username for all email processors. This global property can be overridden by local processor configurations.

```xml
<property
    as="xs:string"
    processor-name="oxf:email"
    name="username"
    value="john"/>
```

### Global SMTP password

Configure the SMTP password for all email processors. This global property can be overridden by local processor configurations.

```xml
<property
    as="xs:string"
    processor-name="oxf:email"
    name="password"
    value="secret"/>
```

### Global SMTP encryption

Configure the SMTP encryption for all email processors. This global property can be overridden by local processor configurations.

```xml
<property
    as="xs:string"
    processor-name="oxf:email"
    name="encryption"
    value="tls"/>
```

### Test SMTP host

Configure a test SMTP host for all email processors. This global property when specified overrides all the other SMTP host configurations for all email processors, whether in the processor configuration or using the `smtp-host` property.

```xml
<property
    as="xs:string"
    processor-name="oxf:email"
    name="test-smtp-host"
    value="smtp.acme.org"/>
```

This property can easily be commented out for deployment, or placed in `properties-local-dev.xml` (see also [Run Modes](../advanced/run-modes.md)).

### Test recipient

Configure a test recipient email address for all email processors. This global property when specified overrides all the other SMTP recipient configurations for all email processors. [\[SINCE Orbeon Forms 2024.1.1\]](../../release-notes/orbeon-forms-2024.1.1.md) If this property is specified, CC and BCC recipients are also ignored.

```xml
<property
    as="xs:string"
    processor-name="oxf:email"
    name="test-to"
    value="joe@example.org"/>
```

## Logging context properties

### oxf.logging.context.enable

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

|               |                                                                                              |
| ------------- | -------------------------------------------------------------------------------------------- |
| Name          | `oxf.logging.context.enable`                                                                 |
| Purpose       | populate SLF4J MDC (`orbeon.*` keys) with request, XForms, and Form Runner context           |
| Type          | `xs:boolean`                                                                                 |
| Default Value | `true`                                                                                       |

For details and available `orbeon.*` keys, see [Logging request and Form Runner context](../../installation/logging.md#logging-request-and-form-runner-context).

### oxf.logging.context.sensitive

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

|               |                                                                                              |
| ------------- | -------------------------------------------------------------------------------------------- |
| Name          | `oxf.logging.context.sensitive`                                                              |
| Purpose       | include `orbeon.session` and `orbeon.username` in the SLF4J MDC logging context              |
| Type          | `xs:boolean`                                                                                 |
| Default Value | `false`                                                                                      |

For details, see [Including sensitive fields or disabling context population](../../installation/logging.md#including-sensitive-fields-or-disabling-context-population).

### oxf.logging.context.http-headers

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

|               |                                                                                              |
| ------------- | -------------------------------------------------------------------------------------------- |
| Name          | `oxf.logging.context.http-headers`                                                           |
| Purpose       | add incoming HTTP headers (`orbeon-incoming-http-header-*`) to the SLF4J MDC logging context |
| Type          | `xs:boolean`                                                                                 |
| Default Value | `false`                                                                                      |

Replaces `oxf.log4j.thread-context.http-headers`, which remains supported as a deprecated alias. For details, see [Logging HTTP headers](../../installation/logging.md#logging-http-headers).

## Rarely used properties

### oxf.log4j-config

|                             |                                                          |
| --------------------------- | -------------------------------------------------------- |
| Name                        | `oxf.log4j-config`                                       |
| Purpose                     | specify the location of the Log4j 1.x configuration file |
| Type                        | `xs:anyURI`                                              |
| Default Value in Properties | `oxf:/config/log4j.xml`                                  |

For details about logging, see [Logging](../../installation/logging.md).

_NOTE: You don't usually need to modify this property and the default location for `log4j.xml` should be preserved._

### oxf.log4j2-config

\[SINCE [Orbeon Forms 2021.1](../../release-notes/orbeon-forms-2021.1.md), [2020.1.6](../../release-notes/orbeon-forms-2020.1.6.md), [2019.2.4](../../release-notes/orbeon-forms-2019.2.4.md), [2019.1.2](../../release-notes/orbeon-forms-2019.1.2.md), [2018.2.5](../../release-notes/orbeon-forms-2018.2.5.md), [2018.1.4](../../release-notes/orbeon-forms-2018.1.4.md)\]

|                             |                                                          |
| --------------------------- | -------------------------------------------------------- |
| Name                        | `oxf.log4j2-config`                                      |
| Purpose                     | specify the location of the Log4j 2.x configuration file |
| Type                        | `xs:anyURI`                                              |
| Default Value in Properties | `oxf:/config/log4j2.xml`                                 |

For details about logging, see [Logging](../../installation/logging.md).

_NOTE: You don't usually need to modify this property and the default location for `log4j2.xml` should be preserved._

### oxf.pipeline.processors

|               |                                                                                        |
| ------------- | -------------------------------------------------------------------------------------- |
| Name          | `oxf.pipeline.processors`                                                              |
| Purpose       | specify the URL of the XML file with processor definitions for the XPL pipeline engine |
| Type          | `xs:anyURI`                                                                            |
| Default Value | `oxf:/processors.xml`                                                                  |

_NOTE: You don't usually need to modify this property._

### oxf.validation.processor

|               |                                            |
| ------------- | ------------------------------------------ |
| Name          | `oxf.validation.processor`                 |
| Purpose       | control the automatic processor validation |
| Type          | `xs:boolean`                               |
| Default Value | Enabled                                    |

Many processors validate their configuration input with a schema. This validation is automatic and allows meaningful error reporting. To potentially improve the performance of the application, validation can be disabled in production environments.

_NOTE: It is strongly discouraged to disable validation, as validation can highly contribute to the robustness of the application._

### oxf.validation.user

|               |                                 |
| ------------- | ------------------------------- |
| Name          | `oxf.validation.user`           |
| Purpose       | control user-defined validation |
| Type          | `boolean`                       |
| Default Value | Enabled                         |

User-defined validation is activated in the [XML Pipeline Definition Language](http://wiki.orbeon.com/forms/doc/developer-guide/xml-pipeline-language-xpl) with the attributes `schema-href` and `schema-uri`. To potentially improve the performance of the application, validation can be disabled in production environments.

_NOTE: It is strongly discouraged to disable validation, as validation can highly contribute to the robustness of the application._

### sax.inspection

|               |                              |
| ------------- | ---------------------------- |
| Name          | `sax.inspection`             |
| Purpose       | enable inspection of SAX events |
| Type          | `xs:boolean`                 |
| Default Value | `false`                      |

SAX is the underlying mechanism in Orbeon Forms by which processors receive and generate XML data. Given only the constraints of the SAX API, it is possible for a processor to generate an invalid sequence of SAX events. Another processor that receives that invalid sequence of events may or may not be able to deal with it without throwing an exception. Some processors try to process invalid SAX events, while others throw exceptions. This means that when a processor generating an invalid sequence of SAX events is used in a pipeline, the problem might go unnoticed, or it might cause some other processor downstream to throw an exception.

To deal more efficiently with those cases, the `sax.inspection` property can be set to `true`. When it is set to `true`, the pipeline engine checks the outputs of every processor at runtime and makes sure that valid SAX events are generated. When an error is detected, an exception is thrown right away, with information about the processor that generated the invalid SAX events.

There is a performance penalty for enabling SAX events inspection. So this property should not be enabled on a production system.

_NOTE: You don't usually need to enable this property._
