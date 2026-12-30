# XPath Form Runner functions

## Availability

[SINCE Orbeon Forms 2016.2]

These functions are only available within the context of Form Runner.

## Configuration

These functions are automatically available from Form Runner.

For plain XForms, the user needs to import the Form Runner function library by adding the following attribute on the first `<xf:model>`:

```
xxf:function-library="org.orbeon.oxf.fr.library.FormRunnerFunctionLibrary"
```

## Namespace

These functions are in the Form Runner namespace:

```
http://orbeon.org/oxf/xml/form-runner
```

This namespace is usually bound to the `fr:` prefix:

```
xmlns:fr="http://orbeon.org/oxf/xml/form-runner"
```

## Base functions

### fr:app-name()

```xpath
fr:app-name() as xs:string
```

Return the form's application name.

### fr:control-string-value()

[SINCE Orbeon Forms 2018.1]

```xpath
fr:control-string-value(
    $control-name   as xs:string,
    $follow-indexes as xs:boolean = false()
) as xs:string*
```

- `$control-name`
    - must correspond to an existing value control (statically)
- `$follow-indexes`
    - if missing, takes the value `false()`.
    - if `false()`
        - This finds the "closest" matching control without checking repeat indexes. When descending into repeat iterations, all repeat iterations are chosen.
    - if `true()`
        - This finds the "closest" matching control by following repeat indexes when possible. When descending into repeat iterations, the iteration matching the enclosing repeat's current index is chosen.

This function returns the value or values of a Form Runner control by name as a sequence of strings, or an empty sequence if the control or
value is not found.

Unless `$section-name` is used (see below), the search takes place only in the context of the current expression. This
means that this function will not find form control values that are:

- in a section template, if called from the top-level form
- in a different section template, if called from a section template
- at the top level, if called from a section template

[\[SINCE Orbeon Forms 2021.1.3\]](../../release-notes/orbeon-forms-2021.1.3.md)

```xpath
fr:control-string-value(
    $control-name   as xs:string,
    $follow-indexes as xs:boolean,
    $section-name   as xs:string
) as xs:string*
```

- `$section-name`
    - specifies the name of a form section identifying one or more (in case of repeated sections) section template instances included in the form
    - the search is limited to searching within those sections
    - if the section name does not identify a section containing a section template, the function returns the empty sequence

### fr:control-typed-value()

[SINCE Orbeon Forms 2018.1]

```xpath
fr:control-typed-value(
    $control-name   as xs:string,
    $follow-indexes as xs:boolean = false()
) as array(xs:anyAtomicType)
```

Like `fr:control-string-value()` (see above), but it returns:

- an XPath `array()` of all the values found 
- each value has an XPath type when possible, including:
    - `xs:string`
    - `xs:boolean`
    - `xs:integer`
    - `xs:decimal`
    - `xs:date`
    - `xs:time`
    - `xs:dateTime`
- `$follow-indexes`
    - if missing, takes the value `false()`.
    - if `false()`
        - This finds the "closest" matching control without checking repeat indexes. When descending into repeat iterations, all repeat iterations are chosen. 
    - if `true()`
        - This finds the "closest" matching control by following repeat indexes when possible. When descending into repeat iterations, the iteration matching the enclosing repeat's current index is chosen.

For indexes in the array where it is not possible to return a typed value, the empty sequence is returned instead.

*NOTE: The reason this returns an XPath array and not an XPath sequence is that this lets the caller know which values are the empty sequence. This wouldn't be possible with an XPath sequence.* 

[\[SINCE Orbeon Forms 2021.1.3\]](../../release-notes/orbeon-forms-2021.1.3.md)

```xpath
fr:control-typed-value(
    $control-name   as xs:string,
    $follow-indexes as xs:boolean,
    $section-name   as xs:string
) as array(xs:anyAtomicType)
```

- `$section-name`
    - specifies the name of a form section identifying one or more (in case of repeated sections) section template instances included in the form
    - the search is limited to searching within those sections
    - if the section name does not identify a section containing a section template, the function returns the empty sequence

### fr:created-dateTime()

[SINCE Orbeon Forms 2016.3]

```xpath
fr:created-dateTime() as xs:dateTime?
```

Return the creation date of the current form data *as of the last read from the database* if available, and the empty sequence otherwise (such as in "new" mode).

### fr:workflow-stage-value()

[\[SINCE Orbeon Forms 2020.1\]](../../release-notes/orbeon-forms-2020.1.md)

```xpath
fr:workflow-stage-value() as xs:string?
```

If a workflow stage has been set for the current form data, then the function returns that workflow stage, as a string. And if no workflow stage has been set, the function returns an empty sequence. Also see the [`set-workflow-stage` action](/form-runner/advanced/buttons-and-processes/actions-form-runner.md#set-workflow-stage).

The function name has a `value` suffix as we anticipate future versions of Orbeon Forms to associate to the workflow stage a *label*, and also possibly a *description*, for cases when the workflow stage needs to be made visible to users. Thus the *value* will be only used to keep track of the current workflow stage, while the *label* and *description* will be user facing, and if needed localized.

### fr:data-status()

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

```xpath
fr:data-status() as xs:string
```

Return the current status of the form data as one of the following strings:

- `'new'`: the document has not been saved yet, and no changes have been made since the form was opened
- `'safe'`: the document has been saved (or loaded from saved data), and there are no unsaved changes (including after [the `set-data-status` action](../../form-runner/advanced/buttons-and-processes/actions-form-runner.md#set-data-status) was called with `status = "safe"`)
- `'autosaved'`: there are unsaved changes, and they have been automatically saved as a draft
- `'unsafe'`: there are unsaved changes that have not been saved or autosaved

This function is particularly useful in button visibility and read-only expressions (such as [`oxf.fr.detail.button.$name.visible` and `oxf.fr.detail.button.$name.enabled`](../../configuration/properties/form-runner-detail-page.md#hiding-and-disabling-buttons)). For example, to enable a button only once the document has been saved and has no pending modifications:

```xpath
fr:data-status() = 'safe'
```

_NOTE: Avoid using `fr:data-status()` or `fr:is-form-data-saved()` in a Calculated Value (`calculate`) formula stored in form data, as updating the calculated value mutates the form data and immediately marks it as having unsaved changes again. Use them instead in button or control Visibility/Read-Only formulas, process conditions, or calculated outputs not stored in the form instance._

See also [`fr:is-form-data-saved()`](#fris-form-data-saved), [the `set-data-status` action](../../form-runner/advanced/buttons-and-processes/actions-form-runner.md#set-data-status), and [the `isFormDataSafe()` JavaScript API](../../form-runner/api/other/form-runner-javascript-api.md#telling-whether-the-form-data-is-safe).

### fr:dataset()

[SINCE Orbeon Forms 2017.1]

```xpath
fr:dataset(
    $dataset-name as xs:string
) as node()?
```

Return the root element of the XML document containing the given dataset.

If the dataset does not exist, return the empty sequence. 

For more on datasets, see [Datasets](../../form-runner/feature/datasets.md).

### fr:document-id()

```xpath
fr:document-id() as xs:string
```

Return the form's document id.

### fr:form-name()

```xpath
fr:form-name() as xs:string
```

Return the form's form name.

### fr:form-title()

[SINCE Orbeon Forms 2018.1]

```xpath
fr:form-title() as xs:string?
```

Return the form's title for the current form language.

### fr:form-runner-link()

[\[SINCE Orbeon Forms 2022.1\]](../../release-notes/orbeon-forms-2022.1.md)

```xpath
fr:form-runner-link(
    $link-type as xs:string
) as xs:string
```

- `$link-type`
    - one of: `'edit'`, `'view'`, `'new'`, `'summary'`, `'home'`, `'pdf'`

<!-- TODO: "landing", "forms"? -->

Create a link back to Form Runner for the given page type. If applicable, the current form's application name, form name, form version, and document id are used.

Example:

```xpath
fr:form-runner-link('edit')
```

might return:

```
https://orbeon.acme.org/forms/fr/acme/sales/edit/3c67ec792809f100ec241d0341783a743fc0d7c1
```

The first part of the URL can be configured with the [`oxf.fr.external-base-url` property](/form-builder/template-syntax.md#links).

### fr:form-version()

```xpath
fr:form-version() as xs:integer
```

Return the form definition's current version. By default, when versioning is not enabled, or in `test` mode, return `1`. 

### fr:is-background()

[\[SINCE Orbeon Forms 2021.1\]](../../release-notes/orbeon-forms-2021.1.md)

```xpath
fr:is-background() as xs:boolean
```

Returns whether the form is running in the background.

See also [Run form in the background API](/form-runner/api/other/run-form-background.md).

### fr:is-browser-environment()

[\[SINCE Orbeon Forms 2021.1\]](../../release-notes/orbeon-forms-2021.1.md)

```xpath
fr:is-browser-environment() as xs:boolean
```

Returns whether the form runtime is running entirely in a browser environment.

As of [Orbeon Forms 2021.1](../../release-notes/orbeon-forms-2021.1.md), this returns:

- `true()`: when the form runs in offline mode (for example using the "Test Offline" Form Builder button) 
- `false()`: in all other cases

### fr:is-design-time()

```xpath
fr:is-design-time() as xs:boolean
```

Return whether the form is shown at design time within Form Builder.

This function is particularly useful for XBL components.

### fr:is-embedded()

[\[SINCE Orbeon Forms 2021.1\]](../../release-notes/orbeon-forms-2021.1.md)

```xpath
fr:is-embedded() as xs:boolean
```

Returns whether the form is running in embedded mode. This includes embedding with:

- the [Form Runner Java embedding API](/form-runner/link-embed/java-api.md)
- the [Form Runner JavaScript Embedding API](/form-runner/link-embed/javascript-api.md)
- the [Form Runner Liferay Proxy Portlet](/form-runner/link-embed/liferay-proxy-portlet.md)
- the Offline mode [\[EXPERIMENTAL SINCE Orbeon Forms 2021.1\]](../../release-notes/orbeon-forms-2021.1.md)

This can, for example, be used to show and hide buttons or form sections only when the form is embedded.

\[SINCE [Orbeon Forms 2021.1.4](../../release-notes/orbeon-forms-2021.1.4.md) and [2022.1](../../release-notes/orbeon-forms-2022.1.md)\]

The function supports an optional parameter:

```xpath
fr:is-embedded($embedding-type as xs:string) as xs:boolean
```

Possible values:

- `portlet`: if passed, returns true if embedding is done via the Form Runner proxy portlet
- `java-api`: if passed, returns true if embedding is done via the Form Runner Java embedding API

Example:

```xpath
fr:is-embedded('java-api')
```

### fr:is-form-data-saved()

```xpath
fr:is-form-data-saved() as xs:boolean
```

Return whether the form data has no unsaved changes (including on a newly opened form before any modification, or after [the `set-data-status` action](../../form-runner/advanced/buttons-and-processes/actions-form-runner.md#set-data-status) was called with a `status` parameter set to `safe`).

Since [Orbeon Forms 2026.1](../../release-notes/orbeon-forms-2026.1.md), this is equivalent to `fr:data-status() = ('new', 'safe')`. To distinguish a newly opened, never-saved document (`'new'`) from an explicitly saved document (`'safe'`), or to detect autosaved drafts (`'autosaved'`), use [`fr:data-status()`](#frdata-status) instead.

### fr:is-form-data-valid()

```xpath
fr:is-form-data-valid() as xs:boolean
```

Return whether the form data is valid, that is the form data does not contain any errors.

### fr:is-noscript()

Return whether the form is in noscript mode.

```xpath
fr:is-noscript() as xs:boolean
```

*NOTE: Starting with Orbeon Forms 2018.1, this always returns `false`.*

### fr:is-pe()

[SINCE Orbeon Forms 2018.2]

```xpath
fr:is-pe() as xs:boolean
```

Return whether the current version of Orbeon Forms is the Professional Edition (PE).

### fr:is-readonly-mode()

```xpath
fr:is-readonly-mode() as xs:boolean
```

Return whether the current page is in a readonly mode such as `view`, `pdf`, or `email`.

### fr:lang()

```xpath
fr:lang() as xs:string
```

Return the form's current language.

### fr:mode()

```xpath
fr:mode() as xs:string
```

Return the Form Runner [mode](/form-builder/formulas-examples.md#modes).

### fr:is-draft()

[\[SINCE Orbeon Forms 2020.1.6\]](../../release-notes/orbeon-forms-2020.1.6.md)

```xpath
fr:is-draft() as xs:boolean
```

Returns `true` if the user is currently editing a draft, `false` otherwise.

### fr:modified-dateTime()

[SINCE Orbeon Forms 2016.3]

```xpath
fr:modified-dateTime() as xs:dateTime?
```

Return the modification date of the current form data *as of the last read from the database* if available, and the empty sequence otherwise (such as in "new" mode).

### fr:pdf-templates()

[SINCE Orbeon Forms 2018.1]

```xpath
fr:pdf-templates() as map(xs:string, xs:string?)*
```

Return the list of PDF templates associated with the current form definition. The return value is a sequence of
`map(xs:string, xs:string?)`, where keys map to values as follows:

- `path`: the path to the PDF template in the persistence layer
- `name`: the name of the PDF template, or the empty sequence if none was provided
- `lang`: the language of the PDF template, or the empty sequence if none was provided

This example shows a dropdown menu which lists the templates with a name:

```
<xf:select1 xmlns:map="http://www.w3.org/2005/xpath-functions/map">
    <xf:label>PDF templates</xf:label>
    <xf:itemset ref="fr:pdf-templates()[exists(map:get(., 'name'))]">
        <xf:label ref="map:get(., 'name')"/>
        <xf:value ref="map:get(., 'path')"/>
    </xf:itemset>
</xf:select1>
```

See also [PDF templates](/form-runner/feature/pdf-templates.md).

### fr:run-process()

```xpath
fr:run-process(
    $scope   as xs:string,
    $process as xs:string
) as xs:boolean?
```

Run the given process given a scope and process content.

This function returns `true()` if the process succeeded, and `false()` otherwise.

Example:

```xml
<xf:action type="xpath">
    fr:run-process('oxf.fr.detail.process', 'set-data-status(status = "safe")')
</xf:action>
```

[\[SINCE Orbeon Forms 2023.1.3\]](/release-notes/orbeon-forms-2023.1.3.md)

The function returns an empty sequence if the process contains at least one asynchronous action, and therefore the process result is yet unknown.

### fr:run-process-by-name()

```xpath
fr:run-process-by-name(
    $scope        as xs:string,
    $process-name as xs:string
) xs:boolean?
```

Run the given process given a scope and process name.

This function returns `true()` if the process succeeded, and `false()` otherwise.

Example:

```xml
<xf:action type="xpath">
    fr:run-process-by-name('oxf.fr.detail.process', 'save')
</xf:action>
```

[\[SINCE Orbeon Forms 2023.1.3\]](/release-notes/orbeon-forms-2023.1.3.md)

The function returns an empty sequence if the process contains at least one asynchronous action, and therefore the process result is yet unknown.

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

When called from a restricted XPath context in a user form, calling a property-defined process is governed by the [allowed processes policy](../../configuration/properties/form-runner-allowed-processes.md) (`oxf.fr.detail.process.allowed-processes.*.*`). Processes defined in the form itself are always allowed.

### fr:process-dateTime()

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

```xpath
fr:process-dateTime() as xs:dateTime
```

When called within a [process](/form-runner/advanced/buttons-and-processes/README.md) context, this function returns the same `xs:dateTime` value for every call during that process. The value corresponds to the time when the process started.

When called outside a process context, the function fails.

### fr:pdf-template-name()

[\[SINCE Orbeon Forms 2025.1.3\]](../../release-notes/orbeon-forms-2025.1.3.md)

```xpath
fr:pdf-template-name() as xs:string?
```

This function returns the name of the PDF template used to produce the PDF attachment of an email. It is meant to be used in the `oxf.fr.email.pdf.filename` property, so that each PDF can be named after its template when [the `email` action attaches several PDFs](/form-runner/advanced/buttons-and-processes/actions-form-runner-email.md#multiple-pdf-attachments).

The function returns the empty sequence when the PDF is not produced from a PDF template, or when called outside the evaluation of that property.

### fr:component-param-value()

[SINCE Orbeon Forms 2018.1]

```xpath
fr:component-param-value(
    $name as xs:string
) as xs:anyAtomicType?
```

This function is similar to `xxf:component-param-value()`, but is designed to be used in XBL components that are expected to run in the context of Form Runner. It searches parameters in this order:

| # | What                                                                                                                                                                                                                                                    | Used When          | Comment                       
|---|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------|-------------------------------|
| 1 | string value of the attribute of the current XBL component's bound node with a name matching the parameter                                                                                                                                              | attribute present  |                               |
| 2 | current form's metadata instance (see below)                                                                                                                                                                                                            | element present    | \[SINCE Orbeon Forms 2018.2\] |
| 3 | value of a property, taking into account the current app/form name. For instance, `xxf:component-param-value('theme')` called from the `fr:recaptcha` component uses the value of the `oxf.xforms.xbl.fr.recaptcha.theme.*.*`, following wildcard rules | property defined   |                               |
| 4 | value of a property without taking into account the current app/form name. For example `oxf.xforms.xbl.fr.recaptcha.theme` property, as done by `xxf:component-param-value()`                                                                           | property defined   |                               |

This allows authors of XBL components to:

- replace an existing call to `xxf:component-param-value()` by `fr:component-param-value()` while maintaining backward compatibility.
- enable users of the component to have different values for the property by app/form, should they need to.
- still allow the component to be used outside of Form Runner.

The Form Runner metadata instance looks like this:

```xml
<xf:instance xxf:readonly="true" id="fr-form-metadata" xxf:exclude-result-prefixes="#all">
    <metadata>
        <application-name>acme</application-name>
        <form-name>order</form-name>
        <title xml:lang="en">ACME Order Form</title>
        <description xml:lang="en"/>
        <xbl>
            <fr:number>
                <grouping-separator>"</grouping-separator>
            </fr:number>
        </xbl>
    </metadata>
</xf:instance>
```

_NOTE: The Form Runner metadata instance is maintained by Form Builder. We do not recommend making changes to that instance._

[SINCE Orbeon Forms 2018.2]

The resulting value is always evaluated as an AVT.

[\[SINCE Orbeon Forms 2022.1.1\]](../../release-notes/orbeon-forms-2022.1.1.md)

The function can take an optional second parameter, which is the id of a component control in scope.

```xpath
fr:component-param-value(
    $name         as xs:string,
    $component-id as xs:string
) as xs:anyAtomicType?
```

### fr:secret()

[\[SINCE Orbeon Forms 2026.1\]](/release-notes/orbeon-forms-2026.1.md)

```xpath
fr:secret(
    $name as xs:string
) as xs:string?
```

Resolves a user-defined configuration secret on the server for the current Form Runner application, form, and active [property profiles](/configuration/properties/property-profiles.md), enforcing the secret's configured access policy.

* `$name`:
    * Logical secret identifier (letters, digits, `-`, or `_`, starting with a letter or digit).
    * Looked up under `oxf.fr.secret.<name>.<app>.<form>` using standard Form Runner wildcard precedence (`<app>.<form>`, `<app>.*`, `*.<form>`, `*.*`).

Access control (`@fr:secret-access` on the underlying `<property>`, configured under **Encryption & Secrets** in `/fr/orbeon/configuration`):

* **`service` (HTTP Services only, default in Configuration UI)**: Returns the secret value **only** while evaluating HTTP authentication credentials (`xxf:username` / `xxf:password`) or request headers (`<xf:header>`, Form Builder HTTP Service headers, Form Builder Action `<fr:service-call><fr:header>` steps, and Form Runner [`send()`](/form-runner/advanced/buttons-and-processes/actions-form-runner-send.md) request headers) of a server-side outbound `http://` or `https://` service submission. When `@fr:secret-allowed-urls` is configured, the outbound request's target URL must match one of the allowed `http://` or `https://` URL prefixes; otherwise, `fr:secret()` returns the empty sequence.
* **`xpath` (Form XPath)**: Returns the secret value in any server-side XPath expression within a matching `(app, form, profile)`.
* **`none` (Disabled; default when `@fr:secret-access` is omitted in `properties-local.xml`)**: Always returns the empty sequence in XPath. Useful to temporarily disable a secret, revoke an inherited secret in a more specific `(app, form)` scope, or store a secret read only by custom server-side JVM code.

`fr:secret()` is evaluated exclusively on the server; secrets are never sent to the browser (including offline forms) and are never returned by `xxf:property()`. If no matching secret exists or the current execution context is not permitted, `fr:secret()` returns the empty sequence.

Examples:

* **Form Runner `send()` process action with a `Bearer` token** (works with `fr:secret-access="service"`; in the Process Editor, add `headers` on **Send HTTP** and choose **Secret** with **Raw value** or **Bearer token**):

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

* **Form Builder HTTP Service & Action Editor** (works with `fr:secret-access="service"`):
  * In the HTTP Service Editor, choose **Secret** under **Default Value** for an HTTP header (with **Raw value** or **Bearer token** format), or choose **Secret** under **Advanced** → **HTTP Authentication** → **Password**.
  * In the Action Editor, choose **Secret** on a **Call Service** parameter row targeting an HTTP header.

* **XForms `<xf:submission>` header** (works with `fr:secret-access="service"`):

    ```xml
    <xf:header>
        <xf:name>Authorization</xf:name>
        <xf:value value="concat('Bearer ', fr:secret('crm-token'))"/>
    </xf:header>
    ```

See [Encrypted configuration secrets and root key rotation](/configuration/advanced/secrets.md) for full configuration details.

## Wizard functions

### fr:is-wizard-body-shown()

[SINCE Orbeon Forms 2016.2]

```xpath
fr:is-wizard-body-shown() as xs:boolean
```

Whether the wizard's body is visible.

### fr:is-wizard-first-page()

[SINCE Orbeon Forms 2016.3]

```xpath
fr:is-wizard-first-page() as xs:boolean
```

Whether the currently-shown wizard page is the first relevant page.

### fr:is-wizard-last-page()

[SINCE Orbeon Forms 2016.3]

```xpath
fr:is-wizard-last-page() as xs:boolean
```

Whether the currently-shown wizard page is the last relevant page. For instance, when using the wizard view, you can use this function to disable buttons until users have reached the last page of the wizard; the following property does so for the "Send" button:

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.button.send.visible.*.*" 
    value="fr:is-wizard-last-page()"/>
```

 ### fr:wizard-toc-position()

\[SINCE [Orbeon Forms 2026.1](../../release-notes/orbeon-forms-2026.1.md), [Orbeon Forms 2025.1.3](../../release-notes/orbeon-forms-2025.1.3.md)\]

```xpath
fr:wizard-toc-position() as xs:string?
```

Returns the wizard table of contents position:

- `"left"`: the table of contents is shown to the left (the default)
- `"separate"`: the table of contents is shown on a separate page
- `"none"`: the table of contents is hidden
- the empty sequence if the form does not use the wizard view

### fr:is-wizard-separate-toc()

[\[SINCE Orbeon Forms 2022.1\]](../../release-notes/orbeon-forms-2022.1.md)

```xpath
fr:is-wizard-separate-toc() as xs:boolean
```

Whether the wizard is configured to have a separate table of contents (equivalent to `fr:wizard-toc-position() = 'separate'`).

### fr:is-wizard-toc-shown()

[SINCE Orbeon Forms 2016.2]

```xpath
fr:is-wizard-toc-shown() as xs:boolean
```

Whether the wizard's table of contents is currently visible. When the table of contents position is `"none"`, this function always returns `false()`.

### fr:wizard-current-page-name()

[\[SINCE Orbeon Forms 2019.1\]](../../release-notes/orbeon-forms-2019.1.md)

```xpath
fr:wizard-current-page-name() as xs:string?
```

- If a wizard page is being shown, the function returns the name of the current wizard page name, which is the section name used in Form Builder.
- Otherwise, it returns the empty sequence. So an empty sequence is returned if the form is not using the wizard view. This can be used as follows to show a button, say the Submit button, only on the last page of the wizard if the form is using the wizard view, but to always show that Submit button if the form isn't using the wizard view.

```xml
<property
        as="xs:string" 
        name="oxf.fr.detail.button.submit.enabled.*.*">
    xxf:is-blank(fr:wizard-current-page-name()) or
    fr:is-wizard-last-page()
</property>
```

## Authentication functions

### fr:can-create()

[\[SINCE Orbeon Forms 2023.1\]](/release-notes/orbeon-forms-2023.1.md)

```xpath
fr:can-create() as xs:boolean
```

Whether the current user has the `create` permission for the current app/form name (Detail page only).

### fr:can-delete()

[\[SINCE Orbeon Forms 2023.1\]](/release-notes/orbeon-forms-2023.1.md)

```xpath
fr:can-delete() as xs:boolean
```

Whether the current user has the `delete` permission for the current form data (Detail page only).

### fr:can-read()

[\[SINCE Orbeon Forms 2023.1\]](/release-notes/orbeon-forms-2023.1.md)

```xpath
fr:can-read() as xs:boolean
```

Whether the current user has the `read` permission for the current app/form name (Detail page only).

### fr:can-update()

[\[SINCE Orbeon Forms 2023.1\]](/release-notes/orbeon-forms-2023.1.md)

```xpath
fr:can-update() as xs:boolean
```

Whether the current user has the `update` permission for the current form data (Detail page only).

### fr:can-list()

[\[SINCE Orbeon Forms 2024.1.1\]](/release-notes/orbeon-forms-2024.1.1.md)

```xpath
fr:can-list() as xs:boolean
```

Whether the current user has the `list` permission for the current app/form name (Detail page only).

### fr:user-ancestor-organizations()

[SINCE Orbeon Forms 2016.3]

```xpath
fr:user-ancestor-organizations(
    $leaf-org as xs:string
) as xs:string*
```

See [`xxf:user-ancestor-organizations()`](extension-http.md#xxfuser-ancestor-organizations).

### fr:user-group()

```xpath
fr:user-group() as xs:string?
```

See [`xxf:user-group()`](extension-http.md#xxfuser-group).

### fr:user-organizations()

[SINCE Orbeon Forms 2016.3]

```xpath
fr:user-organizations() as xs:string*
```

See [`xxf:user-organizations()`](extension-http.md#xxfuser-organizations).

### fr:user-roles()

```xpath
fr:user-roles() as xs:string*
```

See [`xxf:user-roles()`](extension-http.md#xxfuser-roles).

### fr:username()

```xpath
fr:username() as xs:string?
```

See [`xxf:username()`](extension-http.md#xxfusername).

## Attachment functions

[\[SINCE Orbeon Forms 2025.1\]](/release-notes/orbeon-forms-2025.1.md)

For all the following functions, the attachment holder element can be passed as context or as argument.

### fr:attachment-id()

```xpath
fr:attachment-id() as xs:string
fr:attachment-id($el as node()) as xs:string
```

Attachment unique ID. This function can only be called in the context of [the `oxf.fr.persistence.attachments.filename.*.*` property](/configuration/properties/persistence.md#filename-of-stored-attachments).

### fr:attachment-filename()

```xpath
fr:attachment-filename() as xs:string
fr:attachment-filename($el as node()) as xs:string
```

Original attachment filename (e.g. `portrait.jpg`).

### fr:attachment-mediatype()

```xpath
fr:attachment-mediatype() as xs:string
fr:attachment-mediatype($el as node()) as xs:string
```

Attachment file type (e.g. `application/pdf`, `image/jpeg`, etc.).

### fr:attachment-size()

```xpath
fr:attachment-size() as xs:integer
fr:attachment-size($el as node()) as xs:integer
```

Attachment size in bytes.

### fr:attachment-control-name()

```xpath
fr:attachment-control-name() as xs:string
fr:attachment-control-name($el as node()) as xs:string
```

Name of the attachment control.

## Attachment quota functions

[\[SINCE Orbeon Forms 2026.1\]](/release-notes/orbeon-forms-2026.1.md)

These functions expose form-wide and per-control attachment limits, current usage, and remaining capacity. They update dynamically as files are attached or removed and can be used in formulas, dynamic labels, hints, and explanatory text—often paired with [`xxf:format-bytes()`](extension-core.md#xxfformat-bytes).

### Form-level quota functions

#### fr:attachment-form-max-size()

```xpath
fr:attachment-form-max-size() as xs:integer?
```

Returns the configured maximum aggregate attachment size for the form, in bytes, or the empty sequence if no form-level aggregate limit is set.

#### fr:attachment-form-size()

```xpath
fr:attachment-form-size() as xs:integer?
```

Returns the current total size in bytes of all user-uploaded attachments in the form (excluding static form-definition attachments).

#### fr:attachment-form-remaining-size()

```xpath
fr:attachment-form-remaining-size() as xs:integer?
```

Returns the remaining available attachment size for the form, in bytes (clamped to `0`), or the empty sequence if no form-level aggregate limit is set.

### Control-level quota functions

Each of the following functions accepts an optional `$target` argument identifying the attachment control:

* Omitted: uses the current XPath context node.
* A node (for example `$my-attachments`): uses the attachment control's bound node.
* A string (for example `'my-attachments'`): resolves the attachment control by control name.

#### fr:attachment-max-size-per-file()

```xpath
fr:attachment-max-size-per-file() as xs:integer?
fr:attachment-max-size-per-file($target as item()?) as xs:integer?
```

Returns the maximum size per file in bytes for the attachment control, or the empty sequence if unlimited.

#### fr:attachment-max-size-aggregate()

```xpath
fr:attachment-max-size-aggregate() as xs:integer?
fr:attachment-max-size-aggregate($target as item()?) as xs:integer?
```

Returns the maximum aggregate attachment size in bytes configured for the control (for multiple attachment controls), or the empty sequence if unlimited.

#### fr:attachment-control-size()

```xpath
fr:attachment-control-size() as xs:integer?
fr:attachment-control-size($target as item()?) as xs:integer?
```

Returns the current total size in bytes of files attached to the control.

#### fr:attachment-remaining-size()

```xpath
fr:attachment-remaining-size() as xs:integer?
fr:attachment-remaining-size($target as item()?) as xs:integer?
```

Returns the effective remaining attachment size in bytes for the control (the smaller of the control's remaining aggregate size and the form's remaining aggregate size), or the empty sequence if neither is limited.

#### fr:attachment-count()

```xpath
fr:attachment-count() as xs:integer?
fr:attachment-count($target as item()?) as xs:integer?
```

Returns the current number of files attached to the control.

#### fr:attachment-max-files()

```xpath
fr:attachment-max-files() as xs:integer?
fr:attachment-max-files($target as item()?) as xs:integer?
```

Returns the maximum number of files allowed for the control (for multiple attachment controls), or the empty sequence if unlimited.

#### fr:attachment-min-files()

```xpath
fr:attachment-min-files() as xs:integer?
fr:attachment-min-files($target as item()?) as xs:integer?
```

Returns the minimum number of files required for the control (for multiple attachment controls), or the empty sequence if none is configured.

#### fr:attachment-remaining-files()

```xpath
fr:attachment-remaining-files() as xs:integer?
fr:attachment-remaining-files($target as item()?) as xs:integer?
```

Returns the remaining number of files that can be attached to the control (clamped to `0`), or the empty sequence if no maximum file count is set.

#### fr:attachment-automatic-hint()

```xpath
fr:attachment-automatic-hint() as xs:string?
fr:attachment-automatic-hint($target as item()?) as xs:string?
fr:attachment-automatic-hint($target as item()?, $is-multiple as xs:boolean?) as xs:string?
```

Returns the localized automatic hint text for the attachment control based on its effective size, file-count, and mediatype limits and current usage, or the empty sequence if no limits apply.

#### Example

In a dynamic hint or explanatory text template, define template parameters such as:

```xpath
xxf:format-bytes(fr:attachment-remaining-size($documents))
```

and:

```xpath
fr:attachment-remaining-files('documents')
```

to display a live message such as `Remaining space: 1.61 MB (2 files left).`

## Rendered format functions

[\[SINCE Orbeon Forms 2025.1\]](/release-notes/orbeon-forms-2025.1.md)

These functions are useful with the [Confirmation page](/form-runner/feature/confirmation-page.md) feature.

For example, here is how to download a rendered format:

```xml
<!-- Data -->
<my-attachment filename="" mediatype="application/pdf"/>

<!-- Action -->
<xf:setvalue
    ref="my-attachment"
    value="fr:rendered-format-url('pdf')"/>
<xf:setvalue
    ref="my-attachment/@filename"
    value="fr:rendered-format-filename('pdf')"/>

<!-- View -->
<xf:output
    appearance="xxf:download"
    ref="my-attachment"
    xxf:download="{@filename}">
    <xf:label>Download PDF</xf:label>
    <xf:filename  ref="@filename"/>
    <xf:mediatype ref="@mediatype"/>
</xf:output>
```

### fr:rendered-format-url()

```xpath
fr:rendered-format-url(
    $rendered-format as xs:string
) as xs:string
```

This function returns the URL to access the rendered format of the current form data, creating it if it doesn't already exist.

__WARNING: This function can have a significant side-effect if the URL is not yet present, as the rendered format will be created at that time, which can be an expensive operation.__

Parameters:

- `$rendered-format`
    - the rendered format to get or create the URL for
    - possible values: `pdf`, `tiff`, `excel-with-named-ranges`, `xml-form-structure-and-data`

### fr:rendered-format-filename()

```xpath
fr:rendered-format-filename(
    $rendered-format as xs:string
) as xs:string
```

This function returns the filename for the rendered format of the current form data, based on configuration properties:

- `oxf.fr.detail.pdf.filename.*.*`
- `oxf.fr.detail.tiff.filename.*.*`
- `oxf.fr.detail.excel-with-named-ranges.filename.*.*`
- `oxf.fr.detail.xml-form-structure-and-data.filename.*.*`

Parameters:

- `$rendered-format`
    - the rendered format to get the filename for
    - possible values: `pdf`, `tiff`, `excel-with-named-ranges`, `xml-form-structure-and-data`

## See also

- Blog post: [A stable function library for Form Runner](https://blog.orbeon.com/2016/08/a-stable-function-library-for-form.html)
