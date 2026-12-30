# Detail page configuration properties

## Children pages

* [Allowed XPath functions](form-runner-allowed-functions.md)
* [Allowed internal service paths](form-runner-allowed-internal-paths.md)
* [Allowed external HTTP service URLs](form-runner-allowed-external-urls.md)
* [Attachments](form-runner-attachments.md)
* [Email](form-runner-email.md)
* [Initial data](form-runner-initial-data.md)
* [PDF](form-runner-pdf.md)
* [Table of contents](form-runner-toc.md)

## HTML page layout

[\[SINCE Orbeon Forms 2019.2\]](../../release-notes/orbeon-forms-2019.2.md)

Available modes:

* `fixed` (default)
* `fluid`

When in `fluid` mode, the form sections and grids take the entire web browser's viewport size. This also applies when using the [wizard view](../../form-runner/feature/wizard-view.md).

This can also be configured for a particular form in Form Builder's Form Settings dialog.

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.html-page-layout.*.*"
    value="fixed"/>
```

## Density

[\[SINCE Orbeon Forms 2024.1\]](../../release-notes/orbeon-forms-2024.1.md)

Available values:

* `compact`: This is the current default with Orbeon Forms until 2023.1.
* `comfortable`: This is the default for forms created with [Orbeon Forms 2024.1](../../release-notes/orbeon-forms-2024.1.md) and later.
* `roomy`: Choose this for even more spacing between controls.

This sets the spacing between elements in the interface.

This can also be configured for a particular form in Form Builder's Form Settings dialog.

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.density.*.*"
    value="compact"/>
```

See also:

* Blog post: [Form Density Setting](https://www.orbeon.com/2024/11/form-density)

## Color scheme

[\[SINCE Orbeon Forms 2025.1\]](/release-notes/orbeon-forms-2025.1.md)

Available values:

* `light` (default): Light color scheme.
* `dark`: Dark color scheme.
* `system`: Automatically selects between light and dark schemes based on browser/system settings.

This property allows you to switch between the light and dark color schemes.

_NOTE: Until [Orbeon Forms 2025.1](../../release-notes/orbeon-forms-2025.1.md), Form Builder only supports the light color scheme. Since [Orbeon Forms 2026.1](../../release-notes/orbeon-forms-2026.1.md), Form Builder supports the dark color scheme as well. See [Dark mode](../../form-runner/feature/dark-mode.md)._

For Form Runner Detail pages, use:

```xml
<property
    as="xs:string"
    name="oxf.fr.style.color-scheme.*.*"
    value="dark"/>
```

For other pages (Summary, Form Builder Forms, Published Forms, Forms Admin, and Landing pages), use the property without wildcards:

```xml
<property
    as="xs:string"
    name="oxf.fr.style.color-scheme"
    value="dark"/>
```

![Dark color scheme](../../form-runner/images/detail-page-dark-2026.webp)

See also:

* [Dark mode](../../form-runner/feature/dark-mode.md)

## Adding your own CSS files

\[SINCE Orbeon Forms 2017.1]

In addition to `oxf.fr.css.custom.uri`, you can also use the following property, which applies only to the Detail page:

```xml
<property as="xs:string" name="oxf.fr.detail.css.custom.uri.*.*">
    /forms/acme/assets/acme-detail.css"
</property>
```

See also [Adding your own CSS](form-runner.md#adding-your-own-css).

## Adding your own JavaScript files

\[SINCE Orbeon Forms 2017.1]

In addition to `oxf.fr.js.custom.uri`, you can also use the following property, which applies only to the Detail page:

```xml
<property as="xs:string" name="oxf.fr.detail.js.custom.uri.*.*">
    /forms/acme/assets/acme-detail.js"
</property>
```

See also [Adding your own JavaScript](form-runner.md#adding-your-own-javascript).

## Table of contents

See [Table of contents configuration properties](form-runner-toc.md).

## Position of error summary

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.error-summary.*.*"
    value="bottom"/>
```

Where to place the error summary: `top`, `bottom`, `both`, or `none`.

## Ephemeral messages

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

Form Runner displays feedback messages to users when running actions such as [`success-message`](../../form-runner/advanced/buttons-and-processes/actions-form-runner.md#success-message-and-error-message) or [`error-message(appearance = "ephemeral")`](../../form-runner/advanced/buttons-and-processes/actions-form-runner.md#success-message-and-error-message).

For full details, see the [Ephemeral messages feature guide](../../form-runner/feature/ephemeral-messages.md).

### Appearance

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.messages.appearance.*.*"
    value="toast"/>
```

Available values:

* `toast` (default): Displays ephemeral messages as floating toast notifications fixed to the viewport.
* `inline`: Displays messages as inline alert banners at the bottom of the form above the buttons bar (legacy behavior). In `inline` mode, messages are automatically dismissed upon user focus on any control.

### Position

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.messages.position.*.*"
    value="bottom-right"/>
```

Controls the position of the toast notification on screen:

* `bottom-right` (default)
* `bottom-left`
* `top-right`
* `top-left`
* `bottom-center`
* `top-center`

Custom CSS / Bootstrap 5 utility classes can also be specified.

### Auto-dismiss delay

```xml
<property
    as="xs:integer"
    name="oxf.fr.detail.messages.delay.*.*"
    value="10000"/>
```

Specifies the delay in milliseconds before the toast notification automatically disappears (default: `10000` ms / 10 seconds). Set to `0` or negative to disable automatic dismissal.

## Buttons on the Detail page

### Choosing which buttons are shown

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.buttons.*.*"
    value="close clear print pdf save submit"/>
```

The property configures which buttons are included on the Detail page, and in what order they are shown. For more information, see [Buttons and Processes](../../form-runner/advanced/buttons-and-processes/).

### Hiding and disabling buttons

\[SINCE Orbeon Forms 2016.2]

The following properties, where you replace `BUTTON` by a specific button name, control whether a particular button is visible (button visibility) or disabled (or "readonly"):

```xml
oxf.fr.detail.button.BUTTON.visible.*.*
```

```xml
oxf.fr.detail.button.BUTTON.enabled.*.*
```

The value of these properties is an XPath expression. For example the following properties hide, show, and disable buttons depending on whether the wizard shows its table of contents or its body (as of [Orbeon Forms 2022.1](../../release-notes/orbeon-forms-2022.1.md)):

```xml
  <property as="xs:string"  name="oxf.fr.detail.button.wizard-prev.visible.*.*"               >
      fr:owns-lease-or-none-required() and fr:is-wizard-body-shown()
  </property>
  <property as="xs:string"  name="oxf.fr.detail.button.wizard-prev.enabled.*.*">
      not(fr:is-wizard-first-page())
  </property>
  <property as="xs:string"  name="oxf.fr.detail.button.wizard-next.visible.*.*">
      fr:owns-lease-or-none-required() and fr:is-wizard-body-shown()
  </property>
  <property as="xs:string"  name="oxf.fr.detail.button.wizard-next.enabled.*.*">
      not(fr:is-wizard-last-page())
  </property>
  <property as="xs:string"  name="oxf.fr.detail.button.wizard-toc.visible.*.*">
      fr:owns-lease-or-none-required() and fr:is-wizard-separate-toc() and fr:is-wizard-body-shown()
  </property>
```

You can access control values in the data in the following ways, where `foo` is the name of the control:

* Use an expression of the type `//foo`. Note that control elements might not be unique in case of repeats or section templates, and so this returns as many XML elements as there are values in the data, including within repeats and within section templates.
* Use `fr:control-string-value('foo')`. This only works for controls that are not in a section template and returns zero or one value. If the control is repeated, only the first value is returned.
* [\[SINCE Orbeon Forms 2023.1.6\]](../../release-notes/orbeon-forms-2023.1.6.md) You can use the variable notation `$foo` for controls that are not in a section template. If the control is repeated, only the first value is returned.

Example searching data elements:

```xml
<property as="xs:string"  name="oxf.fr.detail.button.save-final.visible.*.*">
    xxf:non-blank(//foo)
</property>
```

Example with `fr:control-string-value()`:

```xml
<property as="xs:string"  name="oxf.fr.detail.button.save-final.visible.*.*">
    xxf:non-blank(fr:control-string-value('foo'))
</property>
```

### Loading indicator for buttons

\[SINCE Orbeon Forms 2016.1]

The property `oxf.fr.detail.loading-indicator.BUTTON.*.*`, where you replace `BUTTON` by a specific button name, allows you to configure which loading indicator, if any, is to be used for that button. The value of the property can be either:

* Empty, which is the default, and means "no loading indicator".
* `modal`, grays out the background, shows a spinner in the center of the screen, and prevents any user input as long as the action triggered by the button is being processed.
* `inline`, shows a spinner inside the button itself.

In the following example, the `send` button is made modal:

```xml
<property 
    as="xs:string"  
    name="oxf.fr.detail.loading-indicator.send.*.*"                 
    value="modal"/>
```

In general, we would expect this property to be used as follows:

* `modal` for buttons performing actions for which allowing users to change the value of fields after the button is pressed wouldn't make any sense, would be confusing, or outright dangerous. This would for instance be the case for _submit_ or _publish_ buttons.
* `inline` for buttons performing actions that are expected to take a little bit of time, like a _save_ operation.
* Empty for any other button.

In all cases, should an action take any noticeable amount of time, Orbeon Forms will always show a loading bar at the top of the page, so users know one of their actions is being processed.

By default, as shown in the below video:

* The `modal` loading indicator is used for the `submit` button.
* The `inline` loading indicator for the _save_ buttons (`save-draft` (up to 2020.1.x), `save-progress` (2021.1 and newer), and `save-final`).

![Loading indicators](../images/loading-indicators.gif)

## Controlling the appearance of control labels

\[SINCE Orbeon Forms 2016.2]

By default, with Form Runner, control labels appear _inline_ above the control. The following property allows overriding this behavior:

```xml
<property
    as="xs:string"
    name="oxf.xforms.label.appearance.*.*"
    value="full"/>
```

Allowed values:

* `full`: labels show inline above the control (the default)
* `full minimal`: labels show inline above the control, but for text, date, and time input fields only, labels show as an HTML _placeholder_ within the field when the field is empty

_LIMITATION: The `minimal` appearance is not supported on combined "Date and Time" fields and on text fields with "Character Counter" appearance._

_NOTE: Only one `minimal` appearance can be used between `oxf.xforms.label.appearance` and `oxf.xforms.hint.appearance`. If both include `minimal`, the label wins._

For more about placeholders, see [Use HTML5 placeholders, in XForms](https://blog.orbeon.com/2012/01/use-html5-placeholders-in-xforms.html).

## Controlling the appearance of control hints

\[SINCE Orbeon Forms 2016.2]

By default, with Form Runner, control hints appear _inline_ under the control. The following property allows overriding this behavior:

```xml
<property
    as="xs:string"
    name="oxf.xforms.hint.appearance.*.*"
    value="full"/>
```

Allowed values:

* `full`: hints show inline below the control (the default)
* `full minimal`: hints show inline below the control, but for text, date, and time input fields only, hints show as an HTML _placeholder_ within the field when the field is empty
* `tooltip`: hints show as tooltips upon mouseover
* `tooltip minimal`: hints show as tooltips upon mouseover, but for input fields only, hints show as an HTML _placeholder_ within the field when the field is empty

Here is how hints appear depending on the type of control they are associated with:

![](../../form-runner/images/placeholder-and-inline-hints.png)

_LIMITATION: The `minimal` appearance is not supported on combined "Date and Time" fields and on text fields with "Character Counter" appearance._

_NOTE: Only one `minimal` appearance can be used between `oxf.xforms.label.appearance` and `oxf.xforms.hint.appearance`. If both include `minimal`, the label wins._

For more about placeholders, see [Use HTML5 placeholders, in XForms](https://blog.orbeon.com/2012/01/use-html5-placeholders-in-xforms.html).

## Display hints inline

\[DEPRECATED SINCE Orbeon Forms 2016.2]

This property sets whether the control hints are shown inline, rather than as tool-tips. The default is `true`.

```xml
<property
    as="xs:boolean"
    name="oxf.fr.detail.hints.inline.*.*"
    value="true"/>
```

Since Orbeon Forms 2016.2, this property is deprecated. Use `oxf.fr.detail.hint.appearance` instead. For backward compatibility, when this property is present, it overrides `oxf.xforms.hint.appearance` and sets it to:

* `full` if set to `true`
* `tooltip` if set to `false`

## Order of LHHA elements

\[SINCE Orbeon Forms 2016.2]

This property sets the respective order, in the generated HTML markup, of label/help/hint/alert and the control element.

_NOTE: It is not recommended to change the default value of this property, which was introduced in the days where CSS couldn't do all it can do now. We recommend styling using CSS instead._

```xml
<property 
    as="xs:string" 
    name="oxf.fr.detail.lhha-order.*.*"                               
    value="help label control alert hint"/>
```

## Initial keyboard focus

\[SINCE Orbeon Forms 4.9]

This property controls whether Form Runner attempts to set focus on the first control upon form load. The default is `true`.

```xml
<property
    as="xs:boolean"
    name="oxf.fr.detail.initial-focus.*.*"
    value="true"/>
```

In some cases, such as [embedding](../../form-runner/link-embed/java-api.md), it can be desirable to disable this by setting the property to `false`.

## Focusable controls

\[SINCE Orbeon Forms 2016.3]

The following properties determine which control types are focusable in the following scenarios:

* initial focus (if enabled by `oxf.fr.detail.initial-focus`)
* switching sections in the table of contents
* switching sections in the wizard table of contents or navigation
* clearing the form data with the "Clear" button
* moving, inserting, or deleting repetitions in repeated grids and sections

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.focus.includes.*.*"
    value=""/>
    
<property
    as="xs:string"
    name="oxf.fr.detail.focus.excludes.*.*"
    value="xf:trigger"/>
```

Until Orbeon Forms 2016.2, only Text Fields (`<xf:input>`) were focusable in these cases. Since Orbeon Forms 2016.3, the default is to allow focus on any input control, including text fields, text areas, dropdown menus, and more. However, buttons are explicitly excluded.

The values of these properties follow the [`include` and `exclude` attributes](../../xforms/focus.md#includes-and-excludes) on the `<xf:setfocus>` action.

## Validation of static lists of choices

[\[SINCE Orbeon Forms 2023.1\]](../../release-notes/orbeon-forms-2023.1.md)

This property allows you to automatically add a validation error when a static list of choices contains invalid values. The default is `false`.

```xml
<property
    as="xs:boolean"
    name="oxf.fr.detail.validate-selection-controls-choices.*.*"
    value="true"/>
```

This can be useful in the following cases:

* to catch errors where selection control values are set using calculations
* to validate work in progress data added with the [Persistence API](../../form-runner/api/persistence/crud.md)

This property might be enabled by default in the future.

This is also automatically enabled when importing form data through the Import page.

## Validation mode

\[SINCE Orbeon Forms 2016.3]

The following property controls whether validation happens as the user types or explicitly when activating a button:

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.validation-mode.*.*"
    value="explicit"/>
```

Values:

* `incremental`: validate as the user types (default)
* `explicit`: validate upon explicit activation of a button

The main purpose of the `explicit` mode is to mimic old-style forms, where validation traditionally happened upon pressing a "Submit" button.

By default, in `explicit` mode, validation occurs:

* when the `validate` Form Runner action runs
* with the Wizard view, in validated mode, when the user attempts to navigate to the next page or select a page in the wizard's table of contents

## Captcha

See [Captcha components](../../form-runner/component/captcha.md).

## Running processes upon page load

\[SINCE Orbeon Forms 2017.2]

Running processes in the background is an Orbeon Forms PE feature.

The following property controls what process(es) to run when the page loads in "new" or "edit" mode:

```
oxf.fr.detail.process.
  after-controls|after-data|before-data.
  background|foreground.
  new|edit|view|pdf|email.
  $app.
  $form
```

where `$app` and `$form` represent a Form Runner application name and/or form name or `*` wildcards, as is usual with Form Runner configuration properties.

The following process names apply:

* `after-controls`: run after the controls are ready:
  * The process runs when controls are "live", which means you can set their values and list of choices.
* `after-data`: run when the data is ready:
  * It has been loaded from the database if needed ("edit" mode).
  * Its initial values and calculations are up to date.
* `before-data`: run before the data's initial values are calculated:
  * The process runs before the data is ready.
  * You cannot set control values and list of choices as a result.

_WARNING: When running the process upon `after-data`, controls are not yet initialized. Because data validation depends on controls being present, data validation does not function in this case. If you need to validate data, for example before saving it or sending it, you must use the `after-controls` process name._

Background options:

* `background`: run only in the background, that is within a service such as the ["run form in the background"](../../form-runner/api/other/run-form-background.md) service
* `foreground`: run only in the foreground, that is when the user is interacting with the page
* `*`: run in both cases

Mode options:

* `new`: run in "new" mode only
* `edit`: run in "edit" mode only
* etc.
* `*`: run in all modes

_NOTE: When running in the background, only the `new` and `edit` modes are supported._

See also [Run form in the background](../../form-runner/api/other/run-form-background.md).

## Warning the user when data is unsafe

\[SINCE Orbeon Forms 2018.2]

When data is _unsafe_, meaning that it has been modified but not saved yet, Form Runner by default shows a warning when attempting to navigate away from the current page or to close the current browser tab or window.

<figure><img src="../images/chrome-leave-site.png" alt="" width="490"><figcaption>Chrome warning when leaving a page</figcaption></figure>

In some cases, in particular when [embedding a form](../../form-runner/link-embed/java-api.md), this can be an inconvenience. The following property allows disabling this behavior.

[\[SINCE Orbeon Forms 2021.1\]](../../release-notes/orbeon-forms-2021.1.md) In addition to `true` or `false`, since the value of the property is an [AVT](../../xforms/attribute-value-templates.md), you can also, when needed, dynamically disable the warning by providing an expression between curly braces. For instance the following would only warn users if the content of the field named `description` has more than 50 characters and if users have made changes to the form since it was loaded:

```xml
<property 
    as="xs:string" 
    name="oxf.fr.detail.warn-when-data-unsafe.*.*"
    value="{string-length(fr:control-string-value('description')) > 50}"/>
```

[\[UNTIL Orbeon Forms 2020.1\]](../../release-notes/orbeon-forms-2020.1.md) The type of the property must be `xs:boolean`, and, consequently, the value must be either `true` or `false`.

```xml
<property 
    as="xs:boolean" 
    name="oxf.fr.detail.warn-when-data-unsafe.*.*"
    value="false"/>
```

See also [the `set-data-status` action](../../form-runner/advanced/buttons-and-processes/actions-form-runner.md#set-data-status).

## Warning the user when data has changed since initially loaded

[\[SINCE Orbeon Forms 2025.1\]](../../release-notes/orbeon-forms-2025.1.md)

When multiple users edit the same form instance simultaneously, or when a single user edits the same form from different browser tabs or sessions, data conflicts can occur. By default, Orbeon Forms will overwrite previously saved data without warning, which can result in lost changes.

It is possible to configure Form Runner to check whether the data has changed since initially loaded by setting the following property to `save-only`:

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.conflict-detection.*.*"
    value="save-only"/>
```

When the conflict detection feature is enabled, saving the data will trigger a check to determine whether the data has changed since the form was loaded.

If no conflicts are detected, saving proceeds as usual. If a conflict is detected, users are presented with a dialog offering two options:

* Save and overwrite: Proceeds with saving the current user's changes, overwriting any changes made by other sessions or tabs
* Discard and reload: Discards the current user's unsaved changes and reloads the form with the latest data from the database

<figure><img src="../images/conflict-detected.png" alt="" width="510"><figcaption><p>Conflict detected</p></figcaption></figure>

### Limitations

Currently, conflict detection only occurs when saving data (`save-only` mode). Future versions may include polling-based conflict detection to warn users of conflicts before they attempt to save.

## Initial data

See [Initial data properties](form-runner-initial-data.md).

## View mode

### Buttons on the view page

You configure which buttons are shown on the view page with the following property:

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.buttons.view.*.*"
    value="back workflow-edit pdf"/>
```

You can use all the buttons available on the Detail page. In addition, the following buttons apply:

* `workflow-edit`
  * Label: "Edit"
  * Action: Navigate back to the Detail page in "edit" mode.

### Showing alerts in view and PDF modes

[\[SINCE Orbeon Forms 2019.1\]](../../release-notes/orbeon-forms-2019.1.md)

The following property allows you to show alerts in the `view` and `pdf` modes. By default, the value is `false` and the alerts do not show.

```xml
<property 
    as="xs:boolean" 
    name="oxf.fr.detail.static-readonly-alert.*.*"
    value="true"/>
```

_NOTE: Alerts show under the fields as usual. Setting this property to `true` doesn't cause the Error Summary to show._

### Showing hints in view and PDF modes

\[SINCE Orbeon Forms 2017.1]

The following property allows you to show hints in the `view` and `pdf` modes. By default, the value is `false` and the hints do not show.

```xml
<property 
    as="xs:boolean" 
    name="oxf.fr.detail.static-readonly-hint.*.*"
    value="true"/>
```

### Calculations in readonly modes

[\[SINCE Orbeon Forms 2021.1\]](../../release-notes/orbeon-forms-2021.1.md)

The following property allows disabling Calculated Value formulas in readonly modes (Review, PDF). By default, the value is `false` and the calculations take place.

```xml
<property 
    as="xs:boolean" 
    name="oxf.fr.detail.readonly.disable-calculate.*.*"
    value="true"/>
```

See also [Form Settings](../../form-builder/form-settings.md#formulas).

### Clearing values of hidden controls

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

By default, when a control, grid, or section becomes hidden (non-relevant) via a Visibility setting or formula, its value is kept in memory while the user interacts with the form. The following property lets you instead immediately clear values of hidden controls:

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.nonrelevant.*.*"
    value="empty"/>
```

Valid values are:

* `keep` (default): values of hidden (non-relevant) controls are preserved.
* `empty`: values of hidden (non-relevant) controls are immediately cleared to empty.

This setting is hierarchical and can be configured at multiple levels, from lowest to highest precedence:

1. Global, per-app, or per-form property `oxf.fr.detail.nonrelevant.*.*` (also configurable on the Form Runner Configuration page under **Formulas**).
2. Form level in [Form Settings → Formulas](../../form-builder/form-settings.md#formulas) (**Clear Hidden Values**).
3. Section and grid level in [Section and Grid Settings → Basic Settings and Formulas](../../form-builder/container-settings.md#formulas) (**Clear Hidden Values**).
4. Control level in [Control Settings → Formulas](../../form-builder/control-settings.md#formulas) (**Clear Value When Hidden**).

Any lower-level setting can override an enclosing level in either direction (for example, enabling clearing for the entire form while keeping values for a specific section or control, or vice versa).

Behavior notes:

* Clearing applies only to hidden (non-relevant) controls, grids, and sections — not to read-only controls.
* Clearing runs during model recalculation, both on initial form load (`new` and `edit` modes) and dynamically as the user interacts with the form. Downstream formulas (such as Calculated Value, Visibility, Required, and Validation) immediately see the cleared value.
* For controls with a **Calculated Value** formula, the calculation is skipped while the control is hidden and cleared, and is automatically recomputed if the control becomes visible again. Controls with an **Initial Value** formula are not re-initialized when shown again.
* For composite controls (such as file and image attachments), associated metadata attributes and unbound child elements are cleared as well.
* Clearing is automatically disabled in Form Builder design time and in read-only modes (such as `view` and `pdf`) when calculations are disabled (`oxf.fr.detail.readonly.disable-calculate.*.*` is `true`).
* Unlike the submission-time [`nonrelevant` parameter](../../form-runner/advanced/buttons-and-processes/actions-form-runner-send.md#send_parameter_nonrelevant) on `send`, which only affects data when sending or submitting, `oxf.fr.detail.nonrelevant.*.*` clears values immediately in the form data model while the form is being edited.

For low-level XForms details, see [The `xxf:nonrelevant` MIP](../../xforms/binds.md#the-xxfnonrelevant-mip).

### Grid tab order

[\[SINCE Orbeon Forms 2023.1\]](../../release-notes/orbeon-forms-2023.1.md)

You can configure the tab order in grids with the following property:

```xml
<property 
    as="xs:string" 
    name="oxf.xforms.xbl.fr.grid.tab-order.*.*"
    value="columns"/>
```

Valid values are `rows` and `columns`.

See also [Grid Tab Order](../../form-builder/grid-settings.md#grid-tab-order) in the Grid Settings dialog.

## Form thumbnail

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

When a form defines a thumbnail image (configured in Form Builder under **Form Settings → About → Form Thumbnail**), you can optionally display it in the Detail page header with the following property:

```xml
<property
    as="xs:boolean"
    name="oxf.fr.detail.show-thumbnail.*.*"
    value="false"/>
```

When set to `true` and the form has a thumbnail, Form Runner renders a split header card showing the 16:9 thumbnail alongside the form title and description (replacing the standard description banner). On narrow screens (`<= 600px`), the thumbnail and text stack vertically. The thumbnail header card is automatically omitted in PDF and TIFF output.

![Form thumbnail displayed in the Detail page header](../../form-runner/images/fr-detail-thumbnail.webp)

The default is `false` for all forms (`*.*`), and `true` for the built-in `orbeon-demos.*` and `orbeon-features.*` demo forms.

See also [Form thumbnail on the Summary page](form-runner-summary-page.md#form-thumbnail).

## PDF mode

See [PDF configuration properties](form-runner-pdf.md).

## See also

* [Summary page configuration properties](form-runner-summary-page.md)
