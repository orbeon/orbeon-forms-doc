# XForms configuration properties

## Default values

For the latest default values of XForms properties, see [`properties-xforms.xml`](https://github.com/orbeon/orbeon-forms/blob/master/src/main/resources/config/properties-xforms.xml).

## XForms properties documented elsewhere

* [Input Control](../../xforms/controls/input.md)
  * `oxf.xforms.label.appearance`
  * `oxf.xforms.hint.appearance`
  * `oxf.xforms.sanitize`
* [Content-Security-Policy header](../advanced/content-security-policy.md)
  * `oxf.xforms.inline-resources`

## Encryption and passwords

### Encryption password

Before Orbeon Forms 4.0, the `oxf.xforms.password` property was defined. It has since been renamed `oxf.crypto.password`. For more information, see [General Configuration Properties](general.md). `oxf.xforms.password` is still supported for backward compatibility. However, it is deprecated and we advise not using it as support might be removed in a future Orbeon Forms version.

### XForms items encoding

With Orbeon Forms 4.0, XForms item values (like in checkboxes, dropdown menus, etc.) are no longer encrypted, but they are encoded by position. The following property can be used to enable or disable this behavior:

```xml
<property
  as="xs:boolean"
  name="oxf.xforms.encrypt-item-values"
  value="true"/>
```

In general, this should be set to `true`, but you can set it to `false` if you need to access the value of selection controls through JavaScript on the client and if the item values are not confidential.

## XPath

### XPath function library

\[SINCE Orbeon Forms 2016.2]

By default, the XForms engine exposes standard XForms functions and a number of extension functions (see [XPath expressions](../../xforms/xpath/)).

The following property allows adding a custom extension XPath function library:

```xml
<property 
    as="xs:string" 
    name="oxf.xforms.function-library" 
    value="org.orbeon.oxf.fr.library.FormRunnerFunctionLibrary"/>
```

When this property is present, the XForms engine attempts to load an extension function library. It does this in two ways:

1. First, it tries to access a Scala object extending `org.orbeon.saxon.functions.FunctionLibrary`.
2. If that fails, it tries to access a Java class and calls a static `instance()` method on it to obtain an `org.orbeon.saxon.functions.FunctionLibrary`.

Scala example:

```scala
object FormRunnerFunctionLibrary extends FunctionLibrary {
  // Expose XPath functions here
}
```

Java example:

```java
class FormRunnerFunctionLibrary {

    private static FunctionLibrary _instance = null;

    public static synchronized FunctionLibrary instance() {
        if (_instance == null)
            _instance = new FormRunnerFunctionLibrary();
        return _instance;
    }
  
  // Expose XPath functions here
}
```

You can also specify this property specifically for a given form by adding an `xxf:function-library` attribute on the first model:

```xml
<xf:model xxf:function-library="org.orbeon.oxf.fr.library.FormRunnerFunctionLibrary">
```

### Exposing XPath data types

The following property controls whether instance types annotations are exposed to XPath 2.0 expressions:

```xml
<property 
    as="xs:boolean" 
    name="oxf.xforms.expose-xpath-types" 
    value="true"/>
```

* If set to `false` (the default), instance types are not made available to XPath expressions.
* If set to `true`, they are made available.

More information: [Type annotations](../../xforms/xpath/type-annotations.md).

### XPath expression analysis

See [XPath Analysis](../../xforms/xpath/expression-analysis.md).

### Allowed XPath functions

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

By default in plain XForms, expressions can invoke standard XPath functions, Orbeon extension functions (`xxf:*`, `exf:*`, etc.), and Java methods via Java reflection (`java:...`). To harden security, Orbeon Forms allows restricting which XPath functions may be called within user-defined expressions.

The restriction mechanism combines two parts:

1. **Document-level allowed functions specification**: defines which function namespaces, individual functions, and Java methods are allowed or denied.
2. **Element-level restriction**: controls which parts of the XForms markup are subject to function restrictions via `xxf:functions="restricted"`.

#### Document-level configuration

You can configure the allowed functions list globally or locally in `properties-local.xml` via the `oxf.xforms.allowed-functions` property (this boot-level property cannot be overridden in the database):

```xml
<property
    as="xs:string"
    name="oxf.xforms.allowed-functions"
    value="math:* fn:* xf:* xs:* map:* array:* xxf:* exf:* fr:* -fn:doc -xxf:call-xpl"/>
```

Alternatively, you can specify this directly on a particular form by adding the `xxf:allowed-functions` attribute on the first `<xf:model>` element (or the document root element):

```xml
<xf:model
    xxf:allowed-functions="math:* fn:* xf:* xs:* map:* array:* xxf:* exf:* fr:* -fn:doc -xxf:call-xpl">
    ...
</xf:model>
```

#### Specification syntax

The allowed functions value is a whitespace-separated list of tokens. Each token can specify an allowed function (`+`, default if omitted) or a denied function (`-`):

* **Namespace wildcards:**
  * `prefix:*` or `+prefix:*`: allows all functions in the given namespace (e.g. `fn:*`, `math:*`, `xf:*`, `xs:*`, `map:*`, `array:*`).
  * `-prefix:*`: denies all functions in the given namespace.
  * Prefixes are resolved using the in-scope XML namespace mappings of the configuration property or `<xf:model>` element.
  * You can also use Clark / URI-qualified syntax: `Q{uri}*` or `-Q{uri}*` (e.g. `Q{http://example.com/ns}*`).
* **Specific functions:**
  * `prefix:name` or `+prefix:name`: allows a specific function (e.g. `+xxf:instance`, `+fn:doc`).
  * `-prefix:name`: denies a specific function (e.g. `-fn:doc`, `-xxf:evaluate`).
  * Unprefixed names (e.g. `concat` or `-doc`) refer to the default XPath function namespace (`http://www.w3.org/2005/xpath-functions`).
  * URI-qualified syntax is also supported: `Q{http://example.com/ns}func` or `-Q{http://example.com/ns}func`.
* **Global wildcards:**
  * `*` or `*:*`: allows all functions.
  * `-*` or `-*:*`: resets the configuration, clearing all previously allowed and denied namespaces and functions (useful when customizing on top of a baseline).
* **Java reflection functions:**
  * Java functions use the `java:` scheme (e.g. `java:java.lang.Math:abs`).
  * By default, calling arbitrary Java methods is denied.
  * `java:*` or `java`: allows all Java reflection calls; `-java:*` or `-java`: denies all Java reflection calls.
  * `java:package.Class:*`: allows all methods of a specific Java class.
  * `java:package.Class:methodName`: allows a specific method of a Java class (e.g. `+java:java.lang.Math:abs`).

#### Precedence order

When determining whether a function `(namespace, localName)` is allowed, rules are evaluated in the following order:

1. Denied specific function QNames (`-prefix:name` or `-Q{uri}name`) &rarr; **denied**
2. Allowed specific function QNames (`+prefix:name` or `+Q{uri}name`) &rarr; **allowed**
3. Denied specific namespaces (`-prefix:*` or `-Q{uri}*`) &rarr; **denied**
4. Allowed specific namespaces (`prefix:*` or `+Q{uri}*`) &rarr; **allowed**
5. Denied Java (`-java:*` or `-java`) &rarr; **denied**
6. Allow all (`*` or `*:*`) &rarr; **allowed**
7. Allowed Java (`java:*` or `java`) &rarr; **allowed**
8. Default &rarr; **denied**

#### Element-level restriction (`xxf:functions="restricted"`)

Restricting allowed functions is applied using the `xxf:functions="restricted"` attribute on XForms elements:

```xml
<xf:bind id="my-binds" ref="data" xxf:functions="restricted">
    <xf:bind id="b1" ref="amount" calculate="math:pow(2, 3)"/>
</xf:bind>
```

Key characteristics:

* **Subtree inheritance:** Any element marked with `xxf:functions="restricted"` restricts all XPath expressions within its entire subtree within that scope (including bind MIPs, controls, AVTs, variables, and actions).
* **XBL component scoping:** XBL components define their own scope. An XBL component scope starts from scratch as **unrestricted**. This ensures that reusable XBL components can internally call any functions they need without being affected by restrictions applied to the enclosing form. Elements inside an XBL component can still be explicitly restricted if desired.
* **Compiler internal helpers:** Safe internal helper functions needed by the XForms and Form Runner compiler (such as `xxf:evaluate-avt`, `xxf:r`, and internal variable resolvers) are automatically permitted so that compiled forms continue to run seamlessly.

#### Compile-time and runtime enforcement

* **Static analysis:** When expressions are compiled (e.g. during form initialization or Form Builder editing), calls to disallowed functions raise a static XPath error (`Function '...' is not allowed in user-defined form expressions`), preventing form loading.
* **Runtime evaluation:** Expressions evaluated at runtime (such as AVTs evaluated via `xxf:evaluate-avt()`) enforce the same allowed functions restrictions.

### Allowed internal service paths

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

To prevent untrusted XForms markup from calling arbitrary internal Orbeon Forms services (which receive an internal `Orbeon-Token`) or reading server resources via `oxf:`/`file:` URIs, Orbeon Forms supports restricting internal service targets on submissions and external instances:

1. **Document-level path allowlist**: configured via the boot-only `oxf.xforms.allowed-internal-paths` property in `properties-local.xml` or the `xxf:allowed-internal-paths` attribute on the first `<xf:model>` (defaults to deny-all when omitted).
2. **Element-level restriction**: applied to `<xf:submission>`, `<xf:instance>`, or ancestor elements via `xxf:internal-services="restricted"`.

#### Path allowlist syntax

The value is a whitespace-separated list of path rules evaluated in order (**last matching rule wins**, default deny):

* `+` (optional, default) allows matching internal paths; `-` denies matching internal paths.
* `*` as a path segment matches a single non-empty segment; `**` matches zero or more segments.
* `-*` or `-/**` clears all prior rules; `*` or `/**` allows all valid normalized internal paths.

On restricted elements:

* Only `http:` and `https:` schemes are allowed (`oxf:`, `file:`, `input:`, etc. are rejected).
* Internal URLs matching the server's service prefix are checked against the internal path allowlist (including before shared instance cache lookups), external `http:`/`https:` URLs are checked against the external URL allowlist below, and traversal or encoded-slash paths (`..`, `%2f`, `\\`, `//`) are rejected.
* Custom `Orbeon-*` headers (except `Orbeon-Form-Definition-Version`) are stripped on internal requests.

For Form Runner user forms, see [Allowed internal service paths](form-runner-allowed-internal-paths.md).

See also [Form Runner allowed functions configuration](form-runner-allowed-functions.md).

### Allowed external HTTP service URLs

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

When `xxf:internal-services="restricted"` is active on `<xf:submission>`, `<xf:instance>`, or an ancestor element, outbound external `http:` and `https:` requests (as well as HTTP `30x` redirect targets) are also restricted by a document-level external URL allowlist and non-public IP guard:

1. **Document-level external URL allowlist**: configured via the boot-only `oxf.xforms.allowed-external-urls` property in `properties-local.xml` or the `xxf:allowed-external-urls` attribute on the first `<xf:model>` (defaults to deny-all when omitted). Supports whitespace- or comma-separated `+`/`-` rules (`*`, `-*`, `https://*`, `http://*`, `https://*.example.com[/path]`, and `https://api.example.com[:port|:*][/path][?queryPrefix]`; last matching rule wins).
2. **Non-public IP guard**: configured via the boot-only `oxf.xforms.allow-private-ips` property (`xs:boolean`, default `false`) in `properties-local.xml` or the `xxf:allow-private-ips` attribute on the first `<xf:model>`. When `false`, external requests and redirects cannot target or resolve via DNS to loopback (`localhost`, `127.0.0.0/8`, `::1`), link-local / cloud metadata (`169.254.0.0/16`, `fe80::/10`), private networks (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `fc00::/7`), Carrier-Grade NAT (`100.64.0.0/10`), or other non-public IP ranges.

For Form Runner user forms (where `oxf.fr.service.http.allowed-urls.*.*` can be configured dynamically per application and form), see [Allowed external HTTP service URLs](form-runner-allowed-external-urls.md).

## File location information

\[SINCE Orbeon Forms 4.4]

The following property specifies whether the XForms engine should keep file location information:

```xml
<property 
    as="xs:string" 
    name="oxf.xforms.location-mode" 
    value="none"/>
```

If the value is `smart`, location data is kept.

Default:

* prod mode: `none`
* dev mode: smart

Keeping location data is useful during development. However, this consumes more memory, especially for very large forms.

_NOTE: Before Orbeon Forms 4.4, location data was always kept._

## Submission

The following property controls some aspects of XForms submission in Orbeon Forms:

```xml
<property 
    as="xs:boolean" 
    name="optimize-get-all" 
    value="true"/>
```

* If set to `true` (the default), Orbeon Forms optimizes submissions with replace="all" and the get method by sending the URL of the submission action directly to the web browser. This however means that submission errors cannot be caught by XForms event handlers after Orbeon Forms has started connecting to the submission URL, as should be the case following the XForms specification.
* If set to `false`, Orbeon Forms buffers the reply so that errors can be handled as per XForms. However, this solution is less efficient.

The following two properties control optimized XForms submissions:

```xml
<property 
    as="xs:boolean" 
    name="oxf.xforms.oxf.xforms.local-submission-forward" 
    value="true"/>
```

* If set to `true` (the default), Orbeon Forms optimizes "local" (i.e. submissions performed to a URL controlled by Orbeon Forms itself) submissions with replace="all", by using the Java Servlet API's forward capability instead of actually performing an HTTP request.
* If set to `false`, Orbeon Forms always uses the HTTP or HTTPS protocol (or other protocol specified), which is less efficient but more flexible.

```xml
<property 
    as="xs:boolean" 
    name="oxf.xforms.oxf.xforms.local-submission-include" 
    value="false"/>
```

* If set to `true` (the default is false), Orbeon Forms optimizes "local" (i.e. submissions performed to a URL controlled by Orbeon Forms itself) submissions with replace="instance", replace="text" or replace="none", by directly using the Java Servlet API's include capability instead of actually performing an HTTP request.
* If set to `false`, Orbeon Forms always uses the HTTP or HTTPS protocol (or other protocol specified), which is less efficient but more flexible.

## Instance inclusion

The following property controls optimized instance inclusion:

```xml
<property 
    as="xs:boolean" 
    name="oxf.xforms.local-instance-include" 
    value="false"/>
```

* If set to `true` (the default is false), Orbeon Forms optimizes "local" (i.e. submissions performed to a URL controlled by Orbeon Forms itself) instance inclusions, by directly using the Java Servlet API's include capability instead of actually performing an HTTP request.
* If set to `false`, Orbeon Forms always uses the HTTP or HTTPS protocol (or other protocol specified), which is less efficient but more flexible.

Note that for any optimized submission or inclusion to occur, the following is required:

* URL must be an absolute path, e.g. /foo/bar. Using an explicit protocol (`http://foo.com/bar`) disables optimized submissions.
* No elements must be passed.
* The submission must be synchronous.

## JavaScript and CSS Resources

The following properties are documented in [JavaScript and CSS assets](../advanced/javascript-css-assets.md):

* `oxf.xforms.minimal-resources`
* `oxf.xforms.combine-resources`
* `oxf.xforms.resources.baseline`
* `oxf.xforms.assets.baseline`
* `oxf.xforms.assets.baseline.excludes`

## Noscript mode

\[DEPRECATED SINCE Orbeon Forms 2016.3]

\[UNTIL Orbeon Forms 2017.2]

The following property controls whether noscript mode is enabled:

```xml
<property 
    as="xs:boolean" 
    name="oxf.xforms.noscript" 
    value="false"/>
```

The following property controls whether noscript mode is supported:

```xml
<property 
    as="xs:boolean" 
    name="oxf.xforms.noscript-support" 
    value="true"/>
```

The noscript mode is enabled only if both properties are true.

_NOTE: The reason there are two properties is that in the future, the XForms engine might be able to determine by itself whether noscript mode is enabled based on what controls and XBL components are in use._

## Controls

### XForms 1.1-compatible of switch/case

[XForms 1.1 specifies](http://www.w3.org/TR/xforms/#ui-switch-module) that a non-visible case behaves as non-relevant.

A property allows enabling XForms 1.1-compatible behavior. (Orbeon Forms did not support this previously and considered that non-visible cases were hidden but still relevant.)

```xml
<property 
    as="xs:boolean" 
    name="oxf.xforms.xforms11-switch" 
    value="true"/>
```

You can also set this property on a per-switch basis:

```xml
<xf:switch xxf:xforms11-switch="true">
    ...
</xf:switch>
```

This property also applies in a similar way to hidden dialogs.

NOTE: In the future, it is expected that:

* This will be enabled by default to be XForms 1.1-compliant out of the box.
* Setting the property to `false` will revert to the pre-March 2010 behavior, as there are cases where keeping hidden cases relevant makes sense.

### XForms repeat updates upon xf:insert and xf:delete

#### With Orbeon Forms 2019.1 and newer

The `xf:insert` and `xf:delete` actions do not attempt to update repeats immediately after completion. Repeats, like any other UI controls, update during the following UI refresh.

There is no configuration to change this behavior.

#### With Orbeon Forms 2018.1 and 2018.2

The `xf:insert` and `xf:delete` actions do not attempt to update repeats immediately after completion. Repeats, like any other UI controls, update during the following UI refresh.

Temporarily, the following property can be used to restore the Orbeon Forms 2017.2 behavior:

```xml
<property 
    as="xs:boolean" 
    name="oxf.xforms.update-repeats"
    value="true"/>
```

However, please note that the behavior is deprecated and support for the Orbeon Forms 2017.2 behavior is expected to be removed altogether in a subsequent Orbeon Forms release.

See also [#3503](https://github.com/orbeon/orbeon-forms/issues/3503).

#### Until Orbeon Forms 2017.2

`xf:insert` and `xf:delete` actions attempted to update repeats immediately after completion, independently from regular UI refreshes.

### Label, help, hint, alert (LHHA) elements

By default, LHHA elements are represented as follows:

* `<xf:label>` uses the HTML `<label>` element
* `<xf:hint>` uses the HTML `<span>` element
* `<xf:help>` uses the HTML `<span>` element
* `<xf:alert>`
  * [\[SINCE Orbeon Forms 2022.1\]](../../release-notes/orbeon-forms-2022.1.md) Use the HTML `<button>` element; this is done so users can tab to the help icon, making it accessible to the keyboard to users who predominantly use a keyboard, either by choice or because they have difficulties using a pointing device.
  * [\[UP TO Orbeon Forms 2021.1\]](../../release-notes/orbeon-forms-2021.1.md) Use the HTML `<span>` element, and in [Orbeon Forms 2021.1.2](../../release-notes/orbeon-forms-2021.1.2.md) and subsequent point releases, you can manually change the value of this property to `button` to make the help icon accessible with the keyboard.

You can configure the following properties in your `properties-local.xml` to change the default configuration.

```xml
<property as="xs:string" name="oxf.xforms.label-element" value="label"/>
<property as="xs:string" name="oxf.xforms.hint-element"  value="span"/>
<property as="xs:string" name="oxf.xforms.help-element"  value="button"/>
<property as="xs:string" name="oxf.xforms.alert-element" value="span"/>
```

If an element is configured to be a label, a `for` attribute pointing to the control is set by the XForms engine.

### Order of control and LHHA elements

_NOTE: For Form Runner, see the_ [_`oxf.fr.detail.lhha-order` property_](form-runner-detail-page.md#order-of-lhha-elements) _instead._

The following property controls the order of label, help, hint, alert, and control elements output by the XForms engine:

```xml
<property 
    as="xs:string" 
    name="oxf.xforms.order" 
    value="label control help alert hint"/>
```

The property uses the order of the predefined tokens `label`, `control`, `help`, `alert`, and `hint` to set the order.

The order applies to most controls, such as `<xf:input>`, etc. Some specific controls or appearances do not use this property:

* `<xxf:dialog>`
* `<xf:group appearance="xxf:fieldset">`

Individual controls also support this property locally:

```xml
<xf:input xxf:order="label help control hint alert">
```

### Focus on control groups

[\[SINCE Orbeon Forms 2022.1\]](../../release-notes/orbeon-forms-2022.1.md)

The following property controls whether `tabindex="0"` is added to control group containers: radio button groups (`role="radiogroup"`), checkbox groups (`role="group"`), and `<xf:group>` `div` containers with `role="group"` and external LHHA references (such as composite controls).

```xml
<property
    as="xs:boolean"
    name="oxf.xforms.a11y.focus-on-groups"
    value="false"/>
```

* [\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md): Defaults to `false`. When tabbing through a form, focus moves directly to the first (or checked) radio button, first checkbox, or first focusable control inside the group, matching standard web UI and accessibility best practices.
* [\[UP TO Orbeon Forms 2025.1\]](../../release-notes/orbeon-forms-2025.1.md): Defaults to `true`, so tabbing first focuses the group wrapper before moving to the controls inside it.

### Two months view

By default, YUI date picker shows as follows:

<figure><img src="../../xforms/images/xforms-datepicker-simple.webp" alt="Default date picker" width="280"></figure>

You can set the `oxf.xforms.datepicker.two-months` property to `true`, and the date picker will show two months at a time:

![Date picker with two months displayed at a time](../../xforms/images/xforms-datepicker-navigator.png)

By default, the property is set to `false` (only one month is shown). You can override by adding the following to your `properties-local.xml`:

```xml
<property 
    as="xs:boolean" 
    name="oxf.xforms.datepicker.two-months" 
    value="false"/>
```

### Navigator

With the `oxf.xforms.datepicker.navigator` property set to `true` (the default), when you click on the month headers, a small dialog allows you to type a year and select a month from a drop-down. This is particularly convenient if the date you want to capture has a chance to be further in the future or in the past (such as a birth date).

![Month and year selection in YUI date picker with navigator and two months properties enabled](../../xforms/images/xforms-datepicker-month-year.png)

You disable the navigator by setting the following property to `false` (it is `true` by default):

```xml
<property 
    as="xs:boolean" 
    name="oxf.xforms.datepicker.navigator" 
    value="false"/>
```

### Upload

#### Maximum upload size

\[SINCE Orbeon Forms 2017.1]

The following property sets the maximum size in bytes of an uploaded file. For example, if you set it to `1000000` (1 MB), and the user attempts to upload a larger file, an error is reported.

```xml
<property 
    as="xs:string"  
    name="oxf.xforms.upload.max-size-per-file"                             
    value="1000000"/>
```

If `oxf.xforms.upload.max-size-per-file` is blank or missing (the default), then the value of the following backward compatibility property is used:

```xml
<property
    as="xs:integer" 
    processor-name="oxf:request"   
    name="max-upload-size"          
    value="100000000"/>
```

The value of `oxf.xforms.upload.max-size-per-file` can be overridden for a specific control using the `xxf:upload-max-size-per-file()` validation function.

This property was previously named `oxf.xforms.upload.max-size`. The old name is still supported for backward compatibility.

Whenever possible, it is recommended to use the Form Runner property [`oxf.fr.detail.attachment.max-size-per-file`](form-runner-attachments.md#maximum-attachment-size) instead of this XForms property.

#### Maximum aggregate upload size (forms)

\[SINCE Orbeon Forms 2017.1]

The following property sets the maximum aggregate size in bytes of all uploaded files for a given instance of form data. For example, if you set it to `1000000` (1 MB), and the form has two upload controls, and you upload a 600 KB upload using the first control, then only 400 KB can be uploaded using the second control, even if a larger maximum size per control was set using the `oxf.xforms.upload.max-size-per-file` property or the `xxf:upload-max-size-per-file()` validation function. If you attempt to upload a larger file, an error is reported.

```xml
<property 
    as="xs:string"  
    name="oxf.xforms.upload.max-size-aggregate-per-form"                   
    value="1000000"/>
```

This property was previously named `oxf.xforms.upload.max-size-aggregate`. The old name is still supported for backward compatibility.

Whenever possible, it is recommended to use the Form Runner property [`oxf.fr.detail.attachment.max-size-aggregate-per-form`](form-runner-attachments.md#maximum-aggregate-attachment-size-forms) instead of this XForms property.

#### Maximum aggregate upload size (controls)

[\[SINCE Orbeon Forms 2024.1\]](../../release-notes/orbeon-forms-2024.1.md)

The following property sets the maximum aggregate size in bytes of all uploaded attachments for each individual attachment control. This property will typically be used to limit the total size of attachments for multiple attachment controls, although it will also be checked for single attachment controls. If you attempt to upload a larger attachment, an error is reported.

```xml
<property 
    as="xs:string"  
    name="oxf.xforms.upload.max-size-aggregate-per-control"                   
    value="1000000"/>
```

Whenever possible, it is recommended to use the Form Runner property [`oxf.fr.detail.attachment.max-size-aggregate-per-control`](form-runner-attachments.md#maximum-aggregate-attachment-size-controls) instead of this XForms property.

#### Allowed file types

\[SINCE Orbeon Forms 2017.1]

The following property specifies which file types (also known as "mediatypes") are allowed for uploaded files. For example, the following values of `image/jpeg application/pdf` specify that JPEG images and PDF files are allowed but no other files.

```xml
<property 
    as="xs:string"  
    name="oxf.xforms.upload.mediatypes"                           
    value="image/jpeg application/pdf"/>
```

The format is as follows:

* the value is a list of space- or comma-separated mediatype ranges
* a mediatype range is one of:
  * `*/*`: all mediatypes allowed
  * `type/*`: all mediatypes with prefix `type` are allowed (for example `image/*`)
  * `type/subtype`: specific mediatype such as `image/jpeg`, `application/atom+xml`, `video/mp4`, etc.

If `oxf.xforms.upload.mediatypes` is blank or missing, all mediatypes are allowed.

The value of `oxf.xforms.upload.mediatypes` can be overridden for a specific control using the `xxf:upload-mediatypes()` validation function.

See also [`oxf.fr.detail.attachment.mediatypes`](form-runner-attachments.md#allowed-file-types)

#### Upload progress

When you use an `<xf:upload>` control, as soon as users select a file, the file is uploaded in the background from the browser to Orbeon Forms. While the file is uploaded, a progress bar is shown in the browser, in place of the file selection control, as in this screenshot:

![Upload Progress](../../xforms/images/xforms-upload-progress-bar.png)

To know how much of the file has been uploaded so far, the browser sends an Ajax request to the server, at a regular interval, asking the server what percentage of the file it has received. By default, the browser sends a request every 2 seconds. You can change this by overriding the following property. You set the value of this property as a compromise: low enough so the progress bar updates at a regular interval giving users a more accurate indication of how far along they are in the upload, and high enough to limit the number of queries made to Orbeon Forms, and thus limit the load on the server.

```xml
<property
    as="xs:integer"
    name="oxf.xforms.delay-before-upload-progress-refresh"
    value="2000"/>
```

## XForms inspector

You can enable the [XForms Inspector](../../form-runner/component/xforms-inspector.md) for all the pages in your site by setting the following property to `true` (the default is `false`):

```xml
<property 
    as="xs:boolean" 
    name="oxf.epilogue.xforms.inspector" 
    value="true"/>
```

## Appearance of radio buttons and checkboxes in review and PDF modes

\[SINCE Orbeon Forms 4.6]

Since Orbeon Forms 4.5, radio buttons and checkboxes in review and PDF modes (or for any static-readonly control appearance) show all items as checkboxes (see the [blog post](https://blog.orbeon.com/2014/03/review-and-pdf-improvements.html)).

If you don't like this behavior, you can set the following two properties:

```xml
<!-- For checkboxes -->
<property 
    as="xs:string" 
    name="oxf.xforms.readonly-appearance.static.select"  
    value="minimal"/>
    
<!-- For radio buttons -->
<property 
    as="xs:string" 
    name="oxf.xforms.readonly-appearance.static.select1" 
    value="minimal"/>
```

These cause the radio buttons and checkboxes to display only the values selected, as text, like for dropdown menus and other selection controls.

## Formatting

### For xf:output

When an `<xf:output>` is bound to a node and that node has a type, the type influences the formatting of the value. For instance, if the node has a type `xs:date`, instead of being shown as "2009-03-11", the value might be shown as "Wednesday March 11, 2009".

_NOTE: This also applies to `<xf:input>` in readonly modes._

Out of the box, Orbeon Forms formats differently values of different types. You can change how values are formatted by setting the properties below. The value of each property is an XPath expression executed on the node bound to the `<xf:output>`. The XPath expression is expected to return a string containing the value which will be shown to the user.

```xml
<property as="xs:string" name="oxf.xforms.format.output.date"     value="..."/>
<property as="xs:string" name="oxf.xforms.format.output.time"     value="..."/>
<property as="xs:string" name="oxf.xforms.format.output.dateTime" value="..."/>
<property as="xs:string" name="oxf.xforms.format.output.decimal"  value="..."/>
<property as="xs:string" name="oxf.xforms.format.output.integer"  value="..."/>
<property as="xs:string" name="oxf.xforms.format.output.float"    value="..."/>
<property as="xs:string" name="oxf.xforms.format.output.double"   value="..."/>
```

Here are some examples of outputs with the default properties:

* `2004-01-07`
  * `xs:date`
  * Wednesday January 7, 2004
* `2004-01-07T04:38:35.123`
  * `xs:dateTime`
  * Wednesday January 7, 2004 04:38:35 UTC
* `04:38:35.123`
  * `xs:time`
  * 4:38:35 pm
* `123456.789`
  * `xs:decimal`
  * 123,456.79
* `123456.789`
  * `xs:integer`
  * 123,456
* `123456.789`
  * `xs:float` or `xs:double`
  * 123,456.789

The default formatting properties for `date`, `time`, and `dateTime` now use the current language by the `xxf:lang()` function, for example:

```xml
<property as="xs:string" name="oxf.xforms.format.output.date">
    if (. castable as xs:date) then
        format-date(xs:date(.), '[FNn] [MNn] [D], [Y]', xxf:lang(), (), ())
    else
        .
</property>
```

This means that the language that is used for the formatting is the language in effect where the control is in use, via the `xml:lang` attribute.

_NOTE: Starting with [Orbeon Forms 2026.1](../../release-notes/orbeon-forms-2026.1.md) and 2025.1.3, `oxf.xforms.format.output.dateTime` is no longer used for the Date and Time control (`<fr:datetime>`) in readonly modes. The control now uses its own configured date and time formats. See [Date and Time](../../form-runner/component/date-and-time.md#format-in-readonly-modes)._

### For xf:input

_NOTE: With [Orbeon Forms 2022.1](../../release-notes/orbeon-forms-2022.1.md), there is no longer support for binding `<xf:input>` to `xs:date`, `xs:time`, and `xs:dateTime` types. Instead, you should use the `<fr:date>`, `<fr:time>`, and `<fr:datetime>` controls._

When an `<xf:input>` is bound to a node and that node has a type, the type influences the formatting of the value. For instance, if the node has a type `xs:date`, instead of being shown as "2009-03-11", the value might be shown as "Wednesday March 11, 2009".

Like for `<xf:output>`, values shown by `<xf:input>` depend on the type of the node bound to the `<xf:input>`. In this case however the `<xf:input>` must be able to not only show a value coming from an instance in a text field, but also parse a new value in that format typed in by users in the text field. Because the `<xf:input>` is able to both format and parse values, what you can do with an `<xf:input>` is more restrictive compared to what you can do with an `<xf:output>`.

You can configure formatting for `<xf:input>` with the two properties below. The value is a "mask" and follows the syntax of the Java [SimpleDateFormat](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/text/SimpleDateFormat.html).

The following masks are supported:

For dates (property `oxf.xforms.format.input.date`):

| Format            | Example    | Description                          |
| ----------------- | ---------- | ------------------------------------ |
| `[M]/[D]/[Y]`     | 11/5/2023  | also called "North American format"  |
| `[D]/[M]/[Y]`     | 5/11/2023  | also called "European format"        |
| `[D].[M].[Y]`     | 5.11.2023  | variation with dot separator         |
| `[D]-[M]-[Y]`     | 5-11-2023  | variation with dash separator        |
| `[M01]/[D01]/[Y]` | 11/05/2023 | force two digits for months and days |
| `[Y]-[M01]-[D01]` | 2023-11-05 | ISO format                           |

For times, see [Time component](../../form-runner/component/time.md).

An `<xf:input>` bound to a node of type `xs:dateTime` is shown as two text fields: one for the date and one for the time. In that case, the date text field uses the formatting defined by `oxf.xforms.format.input.date` and the time text field uses the formatting defined by `oxf.xforms.format.input.time`.

The format is set as follows by default, which covers, in particular, US date and time formats:

```xml
<property 
    as="xs:string"
    name="oxf.xforms.format.input.date"
    value="[M]/[D]/[Y]"/>
```

To change to a European style days-first format for the date and a 24-hour time, you can set the following:

```xml
<property 
    as="xs:string"
    name="oxf.xforms.format.input.date"
    value="[D]/[M]/[Y]"/>
```

## Email address validation

\[SINCE Orbeon Forms 2025.1.4, [2026.1](../../release-notes/orbeon-forms-2026.1.md)\]

By default, the `xf:email` type (used by the Email field) validates the local part (before the `@`) and the domain part using built-in rules based on the XForms and Internet standards. You can configure additional regular expressions to enforce stricter validation on either part, or on both parts, using the following properties:

```xml
<property as="xs:string" name="oxf.xforms.email.local-part-regex" value=""/>
<property as="xs:string" name="oxf.xforms.email.domain-regex"     value=""/>
```

Both properties default to empty.

- When a property is empty, that part is validated using the built-in rules only.
- When set, its regular expression is evaluated in addition to the built-in validation rules, allowing administrators to enforce stricter constraints.
- Either property can be set on its own.

For example, if your backend system rejects email addresses where the local part ends with an underscore before the `@` (such as `john_@example.com`):

```xml
<property as="xs:string" name="oxf.xforms.email.local-part-regex" value=".*[^_]"/>
```

## Error handling

See [XForms Error Handling](../../xforms/error-handling.md).

## Automatic inclusion of XBL bindings

If you write your own XBL components, you need to include the XBL in every page that uses them. To avoid this, you can define a mapping between the namespace in which your XBL components are, and a directory containing the XBL file. Then, following some naming conventions (more on this below), your XBL will be automatically found by Orbeon Forms, without you having to explicitly include it in every page that uses it.

Properties starting with `oxf.xforms.xbl.mapping` specify a mapping between a directory name and a URI:

```xml
<property
  as="xs:string"
  name="oxf.xforms.xbl.mapping.acme"
  value="http://www.acme.com/xbl"/>
```

Consider an example, with the property above set:

1. Say element `<acme:button>` is found by the XForms engine, in your own `http://www.acme.com/xbl` namespace
2. Orbeon Forms looks for a property with a name that starts with `oxf.xforms.xbl.mapping` and with a value equal to the namespace in question (here `http://www.acme.com/xbl`). In this case it finds the property `oxf.xforms.xbl.mapping.acme`.
3. Orbeon Forms extracts the part of the property name after `oxf.xforms.xbl.mapping`. In this case it is: `acme`.
4. This is used to resolve a resource called `oxf:/xbl/acme/button/button.xbl`.
   * The first part of the path is always `xbl`.
   * This is followed by the directory name found in step 3, here: `acme`.
   * This is followed by a directory with the same name as the local name of your component, containing an XBL file also with the same name as your component, here: `button/button.xbl`.
5. The resource, if found, is automatically included in the page for XBL processing

By default, all the `<fr:*>` elements are handled this way, and a mapping is already defined for those components.

## Ajax requests

### Retry mechanism for Ajax requests

Orbeon Forms relies on client-side code (running on the browser) communicating with server-side code (running on your application server). As needed, the client sends a request to the server. In case of communication failure or if the client does not receive an answer from the server after a given timeout, then the client resends the request. The default value of the timeout for Ajax requests is 30 seconds. You can change this value by setting the following property. A value of `-1` disables the retry mechanism.

```xml
<property 
    as="xs:integer" 
    name="oxf.xforms.delay-before-ajax-timeout" 
    value="30000"/>
```

The first time the client retries to send a request, it does so right away. However, the second time it waits for 5 seconds, the third time for 10 seconds, the fourth time for 15 seconds, and so on, until it reaches a maximum delay between retries of 30 seconds. You can configure the "delay increment" (by default 5 seconds) and the "maximum delay" (by default 30 seconds) with the following properties:

```xml
<property 
    as="xs:integer" 
    name="oxf.xforms.retry.delay-increment"     
    value="5000"/>
<property 
    as="xs:integer" 
    name="oxf.xforms.retry.max-delay"           
    value="30000"/>
```

Orbeon Forms handles the case where a request was successfully received and executed by the server, but the response didn't make it to the client. In those cases, the client resends the request to the server. The server detects that this particular request has been already executed, so it doesn't execute it again, and instead resends the same response that was generated the first time around.

### Login page detection

\[SINCE Orbeon Forms 4.5]

You can set the following property to a regexp. When set to a non-empty value, if an Ajax request gets an unexpected page which isn't an Orbeon Forms error and matches the regexp, users will be notified, and Orbeon Forms will reload the form, which in turn is likely to take them to the login page. By default, this property is set to the empty string, meaning that Orbeon Forms doesn't try to detect login pages, and always retries Ajax requests met with an unexpected response that aren't Orbeon Forms error pages. For some background on this, see our blog post [Detecting login pages in Ajax requests](https://blog.orbeon.com/2013/12/detecting-login-pages-in-ajax-requests.html).

```xml
<property 
    as="xs:string"  
    name="oxf.xforms.login-page-detection-regexp"  
    value=""/>
```

### Maximum request size

\[SINCE [Orbeon Forms 2026.1](../../release-notes/orbeon-forms-2026.1.md), [2025.1.3](../../release-notes/orbeon-forms-2025.1.3.md)\]

The following property sets the maximum size in bytes of the body of an Ajax request sent to `/xforms-server`. The default is `10000000` (10 MB). A value of `-1` disables the limit. Requests that exceed the limit are rejected with HTTP status code `413 Request Entity Too Large` (enforced on both `Content-Length` and streamed request bodies).

This limit applies only to XForms Ajax requests (`/xforms-server`) and does **not** restrict file uploads (`/xforms-server/upload`), which remain governed by upload-specific size limits.

```xml
<property 
    as="xs:string"  
    name="oxf.xforms.ajax.max-request-size" 
    value="10000000"/>
```

## Preprocessing step

The XForms engine supports a preprocessing step. By default, this step is disabled. You can enable it with the following properties:

```xml
<property 
    as="xs:boolean" 
    name="oxf.epilogue.xforms.preprocessing" 
    value="true"/>
    
<property as="xs:anyURI"
    name="oxf.epilogue.xforms.preprocessing.uri"
    value="oxf:/my/preprocessing/pipeline.xpl"/>
```

The second property must point to an XPL file with a `data` input and data output. The pipeline can transform the incoming XForms.

## ARIA support in dialogs

If your forms leverage dialogs and your users are likely to use a screen reader, you might want to enable the support for [ARIA](https://www.w3.org/TR/wai-aria/) in dialogs by setting the following property to `true`. By default, the property is set to `false`, as enabling it has a cost in performance on IE.

```xml
<property 
    as="xs:boolean" 
    name="oxf.xforms.use-aria" 
    value="false"/>
```

## Cache control

The following properties, usually set as attributes, control server-side caching:

* `xxf:no-updates`
  * controls whether the dynamic state is cached
  * default: `false`
  * used to disable updating the cache for non-interactive XForms processing, such as when producing PDF output
* `xxf:single-use-static-state`
  * [\[SINCE Orbeon Forms 2023.1\]](../../release-notes/orbeon-forms-2023.1.md)
  * controls whether the static state must be discarded after a single use
    * if JavaScript resources are inline, the state is immediately discarded and not put in cache
    * if JavaScript resources are not inline, the state is put in cache and discarded after the static JavaScript resources are accessed
  * default: `false`
  * used to disable updating the static state cache for one-time XForms processing, such as when testing a form

## See also

* [Content-Security-Policy header](../advanced/content-security-policy.md)
