# Orbeon Forms 2026.1

__Wednesday, December 31, 2025__  

Today we released Orbeon Forms 2025.1! This release introduces new features, many improvements, and bug-fixes!

![Orbeon Forms 2025.1](/images/orbeon-forms-2025.1.webp)

## Major new features

TODO

## Other new features and enhancements

- Navigation bar: Color scheme selector ([#7996](https://github.com/orbeon/orbeon-forms/issues/7996))
- Themes: define your own themes, starting from a built-in theme, with properties or with the new theme editor of the Configuration page ([#7640](https://github.com/orbeon/orbeon-forms/issues/7640)) ([themes doc](../form-runner/styling/themes.md), [theme editor doc](../form-runner/styling/theme-editor.md))
- Detail page: Previous/Next navigation through Summary page search results ([#5407](https://github.com/orbeon/orbeon-forms/issues/5407)) ([doc](../form-runner/feature/navbar.md#search-navigation))
- Option to immediately clear values of hidden (non-relevant) controls, configurable via the `oxf.fr.detail.nonrelevant.*.*` property, Form/Section/Grid/Control Settings in Form Builder, and the XForms `xxf:nonrelevant` MIP ([#2760](https://github.com/orbeon/orbeon-forms/issues/2760)) ([Form Runner doc](../configuration/properties/form-runner-detail-page.md#clearing-values-of-hidden-controls), [XForms doc](../xforms/binds.md#handling-of-non-relevant-values))
- Form Metadata API: Batched filtering by application and form pairs ([#1795](https://github.com/orbeon/orbeon-forms/issues/1795)) ([doc](../form-runner/api/persistence/forms-metadata.md#filtering-by-application-and-form-pairs))
- Wizard: option to hide the table of contents ([#7960](https://github.com/orbeon/orbeon-forms/issues/7960))
- XPath: new `xxf:csv-to-xml()` and `xxf:xml-to-csv()` functions ([#6826](https://github.com/orbeon/orbeon-forms/issues/6826))
- Security: Restrict allowed XPath functions in user forms ([#7266](https://github.com/orbeon/orbeon-forms/issues/7266))
- PDF/A: images in CMYK, with 16 bits per component or with their own color profile no longer make the output fail validation ([#8054](https://github.com/orbeon/orbeon-forms/issues/8054)), and neither do U+FEFF characters ([#8055](https://github.com/orbeon/orbeon-forms/issues/8055)), a server locale with a non-Gregorian calendar ([#8052](https://github.com/orbeon/orbeon-forms/issues/8052)), or long documents with PDF/A-1a and 1b ([#8053](https://github.com/orbeon/orbeon-forms/issues/8053)). The documentation now lists what Orbeon Forms does to produce PDF/A files, and the remaining limitations ([doc](../form-runner/feature/pdf-automatic.md#pdf-a-conformance))
- PDF: automatic PDFs no longer contain an empty interactive form ([#7394](https://github.com/orbeon/orbeon-forms/issues/7394))
- Search API: support language-specific indexed values (such as Form Builder form titles and descriptions) via `<lang>` and `<lang>*</lang>` ([#8192](https://github.com/orbeon/orbeon-forms/issues/8192)) ([doc](../form-runner/api/persistence/search.md#language))

## Compatibility and upgrade notes

### Relational database upgrade

Between Orbeon Forms 2025.1 and 2026.1, you need to upgrade the database schema. For details, see [Relational database schema](../form-runner/persistence/relational-db-schema.md).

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
