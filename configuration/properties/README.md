# Configuration properties

## Overview

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

The **preferred way** to configure Orbeon Forms is through the built-in **[Configuration page](../configuration-ui.md)** (`/fr/orbeon/configuration/new`). It lets administrators search and manage standard and custom properties across global, application, form, and profile scopes with visual editors, validation, encrypted secrets, and immediate runtime updates without restarting the server. Only a small set of [boot-only and security-sensitive properties](#properties-that-require-properties-localxml) still require editing `properties-local.xml`.

Orbeon Forms is configured via _configuration properties_. File-based overrides are stored in a file called `properties-local.xml` inside the Orbeon Forms WAR file at:

```
WEB-INF/resources/config/properties-local.xml
```

Orbeon Forms works out of the box with sensible defaults. When you need to customize behavior—such as setting up database access, access control, themes, or processes—use the [Configuration page](../configuration-ui.md) whenever possible, and use `properties-local.xml` for boot-only properties or deployments managed strictly through static configuration files. This page explains how configuration properties work.

## Setting and overriding properties

You can change file-based properties by editing `properties-local.xml`. That file goes in the directory `WEB-INF/resources/config`, inside the Orbeon Forms web app.

If that file doesn't exist yet in your installation of Orbeon Forms, you can create it by renaming or copying the file `properties-local.xml.template` into `properties-local.xml`. At this point, your `properties-local.xml` will only contain an opening `<properties>` tag and closing `</properties>` tag, and you'll want to edit it to add properties between those two tags, as in:

```xml
<properties xmlns:xs="http://www.w3.org/2001/XMLSchema"
            xmlns:oxf="http://www.orbeon.com/oxf/processors">
    <property as="xs:string"
              name="oxf.fr.persistence.provider.*.*.*"
              value="oracle"/>
</properties>
```

If a property with the exact same name is defined multiple times (for example, if the same property is declared twice in `properties-local.xml`), the last definition in document order takes precedence.

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md) Settings saved in the **[Configuration page](../configuration-ui.md)** (`/fr/orbeon/configuration/new`) are stored in the relational database, override `properties-local.xml` dynamically at runtime, and encrypt passwords and secrets at rest. See [Encrypted configuration secrets and root key rotation](../advanced/secrets.md).

## Properties that require `properties-local.xml`

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

While most Orbeon Forms properties can be managed from the [Configuration page](../configuration-ui.md), the following **boot-only** and **security-locked** properties must be configured in `properties-local.xml` (either because they are needed before Orbeon Forms can read from the database or authenticate an administrator, or because database overrides are intentionally blocked for security):

| Category | Properties | Why `properties-local.xml` is required |
| --- | --- | --- |
| **Cryptography & root keys** | `oxf.crypto.*` (including `oxf.crypto.password`, `oxf.crypto.root.key`, fallback keys, `oxf.crypto.fips.mode`, `oxf.crypto.check-password-strength`, `oxf.crypto.preferred-provider`, KDF settings), `oxf.password`, legacy `oxf.xforms.password` | Needed at startup to encrypt/decrypt secrets and sessions; explicitly rejected from database configuration. |
| **Configuration page access control** | `oxf.fr.configuration.roles` (and any scoped variants) | Explicitly rejected from database configuration to prevent privilege escalation or accidental lockout. |
| **Authentication bootstrap** | `oxf.fr.authentication.method`, `oxf.fr.authentication.container.*`, `oxf.fr.authentication.header.*` | Required so administrators can authenticate before accessing `/fr/orbeon/configuration/new`. |
| **Database & persistence bootstrap** | `oxf.fr.persistence.provider.*.*.*`, `oxf.fr.persistence.<provider>.*` (datasource, active flags, URIs), `oxf.properties.persistence.reload-delay`, `oxf.properties.persistence.document-id` | Required before Orbeon Forms can connect to the database to load saved configuration properties. |
| **XPath sandbox & function libraries** | `oxf.xforms.allowed-functions`, `oxf.xforms.function-library`, `oxf.xforms.xbl-support`, `oxf.fr.detail.formula.allowed-functions.private`, legacy `oxf.xpath.environment-variable.enabled` | Low-level formula sandbox and extension-function registries; explicitly rejected from database configuration. |
| **Internal service path allowlist** | `oxf.xforms.allowed-internal-paths`, `oxf.fr.detail.service.allowed-internal-paths.private`, `oxf.fr.detail.service.allowed-internal-paths.*.*` (and any scoped variants) | Controls which internal Orbeon Forms services user forms may call; explicitly rejected from database configuration. |
| **External service IP guard & XForms URL allowlist** | `oxf.fr.service.http.allow-private-ips.*.*` (and any scoped variants), `oxf.xforms.allowed-external-urls`, `oxf.xforms.allow-private-ips` | Prevents user forms from connecting or resolving to loopback, link-local / cloud metadata, or private IP addresses; explicitly rejected from database configuration (note: `oxf.fr.service.http.allowed-urls.*.*` _can_ be configured in the Configuration page for public URLs). |
| **Allowed processes baseline** | `oxf.fr.detail.process.allowed-processes.private` | Built-in baseline of processes callable from user forms; explicitly rejected from database configuration (note: `oxf.fr.detail.process.allowed-processes.*.*` _can_ be configured in the Configuration page). |

## Properties you must configure

You must set the [`oxf.crypto.password`](/configuration/properties/general.md#oxf.crypto.password) property to something different from the default.

[\[SINCE Orbeon Forms 2023.1\]](/release-notes/orbeon-forms-2023.1.md)

Orbeon Forms will cause an error when starting if the default value for `oxf.crypto.password` is used. This is to prevent you from using the default value in production.

In addition, a password strength checker will also cause an error if the password is too weak. Ideally, use a randomly-generated strong password.

## Documentation for specific properties

Each Orbeon Forms subsystem defines its own properties. They are documented in the following pages:

- [General properties](general.md)
- [Property profiles](property-profiles.md)
- [Form Runner properties](form-runner.md)
    - [Detail page](form-runner-detail-page.md)
        - [Attachments](form-runner-attachments.md)
        - [Email](form-runner-email.md)
        - [PDF](form-runner-pdf.md)
    - [Persistence](persistence.md)
    - [Summary page](form-runner-summary-page.md)
- [Form Builder properties](form-builder.md)
- [XForms properties](xforms.md)

## What's in a property

A property is made of:

- a _type_, such as `xs:boolean`
- a _name_, such as `oxf.resources.versioned`
- a _value_, such as `true`
- optionally, and rarely, a _processor name_, such as  `oxf:page-flow`, which refers to an XPL processor name
- optionally [\[SINCE Orbeon Forms 2026.1\]](/release-notes/orbeon-forms-2026.1.md):
    - `profiles`, a space-separated list of [property profiles](property-profiles.md)
    - foreign-namespaced extension attributes, such as `fr:secret-access` and `fr:secret-allowed-urls` (`xmlns:fr="http://orbeon.org/oxf/xml/form-runner"`) when [defining secrets in property files](../advanced/secrets.md#defining-secrets-in-property-files)

This is typically put together like this in `properties-local.xml`:

```xml
<property
  as="xs:boolean"
  name="oxf.resources.versioned"
  value="true"/>
```

Some properties support wildcards, for example:

```
oxf.fr.persistence.app.uri.*.*.*
```

You can also place longer property values inline [SINCE Orbeon Forms 4.6]:

```xml
<property as="xs:string" name="oxf.fr.detail.process.save-final.*.*">
    require-uploads
    then validate-all
    then save
    then success-message("save-success")
    recover error-message("database-error")
</property>
```

Changes to most properties are taken into account as soon as you save your property file (e.g. `properties-local.xml`), however changes to some properties are only taken into account when the server is first started.

## Categories of properties

Properties fall in two categories:

- *standard*, which means they are defined by Orbeon Forms
- *custom*, which means they are defined by form authors, administrators or integrators

All standard properties have standard values defined in built-in property files, described in the pages linked above, and can be overridden when needed.

In general, here is how you deal with properties:

- you look up the documentation for a given property
- if needed, you set or override the property in `properties-local.xml`

## Wildcards in properties

Property names may be defined using wildcards. A property name is assumed to be built as a series of path elements separated by  `.`  characters. A path element may contain a  `*`  character instead of an actual path element value.

```xml
<property
  as="xs:anyURI"
  name="oxf.fr.persistence.app.uri.*.*.*"
  value="/fr/service/exist"/>

<property
  as="xs:anyURI"
  name="oxf.fr.persistence.app.uri.*.*.data"
  value="/fr/service/oracle"/>

<property
  as="xs:anyURI"
  name="oxf.fr.persistence.app.uri.orbeon.builder.form"
  value="/fr/service/resource"/>
```

In this example:

* If the property name `oxf.fr.persistence.app.uri.orbeon.builder.form`  is requested, the value  `/fr/service/resource`  is returned (exact match).
* If the property name `oxf.fr.persistence.app.uri.orbeon.foobar.data`  is requested, the value  `/fr/service/oracle`  is returned, because the path elements  `orbeon`,  `foobar`  match wildcards, and  `data`  matches the last path element.
* If the property name `oxf.fr.persistence.app.uri.orbeon.foobar.form`  is requested, the value  `/fr/service/exist`  is returned, because the path elements  `orbeon`,  `foobar`  and  `form`  all match wildcards.

This allows creating hierarchical properties with generic defaults and more specific values.

In general these are used with Form Runner or Form Builder and in these cases:

* The first wildcard matches a form's "application name"
* The second wildcard matches a form's "form name"

There is a precedence order with wildcards:

1. an exact match is checked first and always wins if found
2. a wildcard match is done then, starting from the left

So:

* `foo.bar`  wins over  `*.*`,  `*.bar`, and  `foo.*`
* `foo.*`  wins over  `*.bar`

## Built-in property files

The default values for those properties are provided in the following files, which are stored in `orbeon-resources-private.jar`:

* `config/properties-dev.xml`
    * root of  `dev`  mode properties
* `config/properties-prod.xml`
    * root of  `prod`  mode properties
* `config/properties-base.xml`
    * base Orbeon Forms properties
* `config/properties-xforms.xml`
* `config/properties-form-runner.xml`
* `config/properties-form-builder.xml`
In general, you shouldn't modify these files.

## Properties types

Properties have a documented type, which must be one of the following:

* `xs:string`
* `xs:boolean`
* `xs:integer`
* `xs:anyURI`
* `xs:QName`
* `xs:date`
* `xs:dateTime`
* `xs:NMTOKENS`

## Defining your own properties

In addition to the standard properties, you can define your own properties. You can then access them from:

* XPath expressions in XForms with [`xxf:property()`](../../xforms/xpath/extension-core.md#xxfproperty).
* XPath expressions in XPL with `p:property()`, where the prefix `p` is mapped to the namespace `http://www.orbeon.com/oxf/pipeline`.
* XPath expressions in XSLT with `pipeline:property()`, where the prefix pipeline is mapped to namespace `java:org.orbeon.oxf.processor.pipeline.PipelineFunctionLibrary`.

In all cases, for security reasons, those functions won't return the value of encrypted secrets or properties whose names match sensitive patterns (such as `password`, `secret`, `token`, `api-key`, or `credential`). Note also that [`xxf:property()`](form-runner-allowed-functions.md) is disallowed by default in user-authored Form Runner formulas since [Orbeon Forms 2026.1](../../release-notes/orbeon-forms-2026.1.md) — to expose an API key or bearer token safely to Form Builder HTTP Services or server-side formulas, define a secret in **Encryption & Secrets** and retrieve it with [`fr:secret()`](../../xforms/xpath/extension-form-runner.md#frsecret) (see [Encrypted configuration secrets and root key rotation](../advanced/secrets.md)).

## Different properties for dev vs. production

In general, you can define all your custom properties in `properties-local.xml`. However, if the value of a property needs to differ depending on the environment, e.g. the value is different for `dev` and `prod`, then you can define those properties twice, in `properties-local-dev.xml` *and* `properties-local-prod.xml`, and have different values defined for the property depending on the file. In that case, you would still keep your custom properties that don't differ depending on the environment in `properties-local.xml`.

- Properties you define in `properties-local-dev.xml` apply in `dev` run mode only, and in that case override properties in `properties-local.xml`.
- Properties you define in `properties-local-prod.xml` apply in `prod` run mode only, and in that case override properties in `properties-local.xml`.

## For contributors: properties subsystem initialization

The properties sub-system is initialized after the [Resource Manager](/xml-platform/resources/resource-managers.md) (the properties being read like any other Orbeon Forms resources). By default, the following top-level URL is loaded:

* web app in `prod` mode:  `oxf:/config/properties-prod.xml`
* web app in  `dev`  mode:  `oxf:/config/properties-dev.xml`
* command-line:  `oxf:/properties.xml`

Property files support inclusions via XInclude. This is the mechanism used by Orbeon Forms to load  all the secondary property files.
