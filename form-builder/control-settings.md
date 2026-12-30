# Form Builder control settings

## Introduction

The Control Settings dialog allows controlling all the aspects of a control besides its label and hint. The dialog has several tabs, detailed below.

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

* **Switch control type in place**: A searchable control-type dropdown lets you switch a control to a compatible control type without deleting and recreating it (preserving name, labels, bindings, and formulas where compatible).
* **Always-visible syntax-highlighted formula editors**: On the **Formulas** tab, XPath formula editors are always visible with syntax highlighting, formatting, and autocompletion.
* **Initial focus**: Configure `initial-focus` directly in Control Settings so a specific field receives keyboard focus when the form opens.
* **Shorter, filtered PDF field names**: PDF template field pickers show concise, filtered names for faster mapping.

![Control Settings Formulas tab with syntax highlighting](images/fb-control-settings-formulas.webp)

### Basic Settings

![Basic Settings tab](images/fb-control-settings-basic.webp)

#### Basic options

The control _name_ specifies an identifier for the control, unique in the entire form (except [Section Templates](section-templates.md)). The identifier is used for the following:

* to refer to the control value from formulas, using the variable notation `$foo` where `foo` is the control name
* to determine an XML element name when the form data is represented as XML

If a control name is not explicitly specified, Form Builder assigns a default name, such as `control-42`.

A control name can be changed, provided it doesn't collide with another control name (an error will show otherwise).

[\[SINCE Orbeon Forms 2019.1\]](../release-notes/orbeon-forms-2019.1.md)

See [Renaming of controls and formulas](formulas.md#renaming-of-controls-and-formulas).

**Main options**

The following options are available:

* **Persist control value:**
  * [\[SINCE Orbeon Forms 2025.1.1\]](/release-notes/orbeon-forms-2025.1.1.md)
  * Persist the value of this control. This is selected by default for most form controls, except for the Explanatory Text and Button controls. When not selected, the control value is not persisted in the database.
  * When this option is not selected, it is not possible to index or encrypt control data (see below).
  * See also: [Non-persisted control values](https://www.orbeon.com/2026/03/non-persisted-control-values)
* **Index control:**
  * SINCE [Orbeon Forms 2021.1](../release-notes/orbeon-forms-2021.1.md)
  * Index the value of this control even if it's not shown or searchable from the Summary page, or bulk editable. This makes the control accessible from the [search API](../form-runner/api/persistence/search.md).
* **Show on Summary page:**
  * When selected, the control value is visible as a Summary page column and searchable.
  * [\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md) Displays the control's column position (`Position X of Y`) with a **Change order…** link that jumps directly to the [Summary Page tab](form-settings/summary-page.md#form-field-column-order) of Form Settings.
* **Allow bulk edit:**
  * When selected, the control value can be bulk edited from the Summary page.
* **By default, sort by this column:**
  * [\[SINCE Orbeon Forms 2025.1\]](../release-notes/orbeon-forms-2025.1.md)
  * Change the default sort column on the Summary page.
* **Encrypt data at rest:**
  * SINCE Orbeon Forms 2018.1
  * This is an Orbeon Forms PE feature.
  * See [Field-level encryption](field-level-encryption.md) for details.

**Role restriction**

[\[SINCE Orbeon Forms 2023.1\]](../release-notes/orbeon-forms-2023.1.md)

It is possible to restrict the "Show on Summary page" and "Allow bulk edit" options to one or more specific roles (i.e. group of users). When multiple roles are specified, the logic that applies can be chosen as well. If "All" is selected, then all specified roles must be present. If "Any" is selected, just one of the specified roles must be present.

<figure><img src="images/control-settings-restrict-to-role.png" alt="Role restriction" width="492"><figcaption><p>Role restriction</p></figcaption></figure>

**Bulk action**

[\[SINCE Orbeon Forms 2024.1\]](../release-notes/orbeon-forms-2024.1.md)

By default, bulk edition of form data on the Summary page will simply save the updated form data. You can also specify a custom process to run by selecting "Run process" instead of "Save data".

<figure><img src="images/control-settings-bulk-process.png" alt="Bulk process" width="485"><figcaption><p>Bulk process</p></figcaption></figure>

The selected process is responsible for saving the data.

It's possible to specify a list of processes available for selection in the Control Settings dialog. This is done by specifying the following property:

```xml
<property
    as="xs:string"
    name="oxf.fr.summary.bulk-processes.*.*"
    value="process1 process2"/>
```

The value is a space-separated list of process names. By default, this property is empty.

The processes must not only be listed in the `oxf.fr.summary.bulk-processes` property, but also be defined as individual `oxf.fr.detail.process` properties. See [Simple process syntax](../form-runner/advanced/buttons-and-processes/syntax.md) for more information.

#### Default sort column

[\[SINCE Orbeon Forms 2025.1\]](../release-notes/orbeon-forms-2025.1.md) By default, data entries on the Summary page are sorted by last modification date/time, from most recent to least recent. You can change that behavior by checking the "By default, sort by this column" checkbox. When this setting is enabled, the Summary page will sort the data entries by the selected control when first loaded. It will still be possible to change the sort column and direction by clicking on the column headers.

<figure><img src="images/control-settings-sort-by-this-column.png" alt="Default sort column" width="264"><figcaption><p>Default sort column</p></figcaption></figure>

When enabled on a control, this setting will automatically be disabled on all other controls.

**Email options**

The following email options are available:

_NOTE: SINCE Orbeon Forms 2018.2, these options are in a separate list._

* **Email recipient:**
  * When selected, the control is used to determine an email recipient ("To:") when the form data is sent by email.
  * If more than one non-blank email address is found, they are all included as email recipients. In addition, the `oxf.fr.email.to` property is used.
  * A single control value can contain more than one email address, separated by commas (`,`) or spaces.
* **Email carbon copy recipient:**
  * SINCE Orbeon Forms 2017.1
  * When selected, the control is used to determine a carbon copy email recipient ("Cc:") when the form data is sent by email.
  * If more than one non-blank email address is found, they are all included as email recipients. In addition, the `oxf.fr.email.cc` property is used.
  * A single control value can contain more than one email address, separated by commas (`,`) or spaces.
* **Email blind carbon copy recipient:**
  * SINCE Orbeon Forms 2017.1
  * When selected, the control is used to determine a blind carbon copy email recipient ("Bcc:") when the form data is sent by email.
  * If more than one non-blank email address is found, they are all included as email recipients. In addition, the `oxf.fr.email.bcc` property is used.
  * A single control value can contain more than one email address, separated by commas (`,`) or spaces.
* **Email sender:**
  * SINCE Orbeon Forms 2017.1
  * When selected, the control is used to determine an email sender ("From:") when the form data is sent by email.
  * Only _one_ "From:" email address is used, specifically the first non-blank address selected in the form. If no such address is found the `oxf.fr.email.from` property is used.
* **Email reply-to:**
  * SINCE [Orbeon Forms 2020.1](../release-notes/orbeon-forms-2020.1.md)
  * When selected, the control is used to determine a reply-to address ("Reply-To:") when the form data is sent by email.
  * Only _one_ "Reply-To:" email address is used, specifically the first non-blank address selected in the form. If no such address is found the `oxf.fr.email.reply-to` property is used.
* **Exclude from email body:**
  * SINCE Orbeon Forms 2018.1
  * When using "All Control Values" in an [email body template](email-settings.md), controls selected with this checkbox will be _excluded_ and omitted from the email body.
* **Include as email attachment**:
  * SINCE Orbeon Forms 2016.1
  * this option only shows for file and image attachments
  * when the property `oxf.fr.email.attach-files` is set to `selected`, only file and image attachments with this option checked are attached to the email
* **Show in email subject:**
  * DEPRECATED SINCE Orbeon Forms 2018.1: Use a [template for the subject](email-settings.md) instead.
  * When selected, the control value is used as part of the subject of the email when the form data is sent by email.
  * If more than one non-blank value is found, they are all included in the email subject, comma-separated.

[\[SINCE Orbeon Forms 2021.1.4\]](../release-notes/orbeon-forms-2021.1.4.md)

Email addresses can now contain a name, following the standard syntax:

```
John Smith <john@example.org>
```

Or:

```
"John Smith" <john@example.org>
```

When more than one email is present, if you specify names, you must use commas exclusively as a separator (with whitespace allowed around commas):

```
John Smith <john@example.org>, Alice <alice@acme.org>
```

Or:

```
"John Smith" <john@example.org>, "Alice" <alice@acme.org>
```

#### Name of the PDF field

\[SINCE Orbeon Forms 2018.2]

This informational field shows the name of the field to use when using a PDF template.

See also [PDF templates](../form-runner/feature/pdf-templates.md).

#### Custom CSS classes

The "Custom CSS Classes" field allows you to add CSS classes that will be applied to the control in the resulting HTML. This is useful for applying custom styling. Note that CSS classes themselves do not directly define styles; instead, they serve as space-separated tokens that you can reference in [your own CSS files](../form-runner/styling/css.md).

For example, you might specify:

```
my-name-field my-highlight
```

In this example, the `my-` prefix is used as a best practice to prevent conflicts with other CSS classes on the page. In your custom CSS file, you can target these classes using a selector, such as:

```css
.orbeon .my-name-field.my-highlight input {
  border-color: blue;
}
```

#### Autocomplete attribute

[\[SINCE Orbeon Forms 2023.1\]](../release-notes/orbeon-forms-2023.1.md)

The "Autocomplete attribute" dropdown allows specifying an [HTML autocomplete value](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete) for controls for which it makes sense to do so. Such a value tells the browser that it can suggest values for the field or, in the case of the `off` value, that it shouldn't suggest any value.

#### Control appearance

\[SINCE Orbeon Forms 4.10]

Some controls support more than one appearance. For example, a single selection control can appear as a dropdown menu, or as radio buttons. When available, the "Control Appearance" selector allows selecting and changing the appearance of the control.

See also [How the new Form Builder Appearance Selector Works](https://blog.orbeon.com/2015/06/how-new-form-builder-appearance.html).

#### Custom control settings

Some controls have custom settings. For example:

![Custom Control Settings](images/fb-control-settings-custom-properties.webp)

The following controls have custom settings:

* [Number](../form-runner/component/number.md#form-builder-support)
* [Currency](../form-runner/component/number.md#form-builder-support)
* [Country](../form-runner/component/country.md#parameters-and-form-builder-settings) [\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)
* [Phone Number](../form-runner/component/phone.md#parameters-and-form-builder-settings) [\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)
* [US Phone Number](../form-runner/component/us-phone.md)
* Date
* Time
* Date and Time
* [Dropdown Date](../form-runner/component/dropdown-date.md#configuration)
* Dropdown
* Dropdown with Search
* [File Attachment](../form-runner/component/attachment.md#disallowing-attachment-download)
* [Image Attachment](../form-runner/component/image-attachment.md#form-builder-customer-settings) [\[SINCE Orbeon Forms 2022.1\]](../release-notes/orbeon-forms-2022.1.md)

See also [Control metadata for the Control Settings dialog](metadata.md#control-metadata-for-the-control-settings-dialog)

#### Automatic PDF options

[\[SINCE Orbeon Forms 2021.1\]](../release-notes/orbeon-forms-2021.1.md)

When producing a PDF file, single-selection controls like the "Static Dropdown" normally just output the selected value. However, in some cases, it is useful for the user to see all the available options.

You can achieve this with the "Automatic PDF" options in the "Control Settings" dialog for single-selection controls. This option is hierarchical: you can set it at the field level, form level, or globally. They are:

* **Use default**: use the form settings, and if they also have "Use default" use the property (see below)
* **Show the selected value only**: the label for the selected value shows
* **Show all values as radio buttons**: all possible values show as radio buttons and the selected value, if any, shows selected

<figure><img src="images/control-settings-pdf-options.png" alt="Automatic PDF options" width="230"><figcaption><p>Automatic PDF options</p></figcaption></figure>

The supported properties are:

* `oxf.xforms.xbl.fr.dropdown-select1.pdf-appearance.*.*`
* `oxf.xforms.xbl.fr.dropdown-select1-search.pdf-appearance.*.*`

The possible values for each property are:

* empty: show the selected value only (default)
* `full`: show all values as radio buttons

Example to change the default for the "Static Dropdown" control to showing all values in the automatic PDF:

```xml
<property 
    as="xs:string" 
    name="oxf.xforms.xbl.fr.dropdown-select1.pdf-appearance.*.*"
    value="full"/>
```

The global default is "Show the selected value only".

### Validations and alerts

![Validations and alerts tab](images/fb-control-settings-validations.webp)

See [Form Builder Validation](validation.md) for details.

### Formulas

![Formulas tab](images/fb-control-settings-formulas.webp)

See [Formulas](formulas.md) for details.

\[SINCE Orbeon Forms 2018.2]

The "Yes" and "No" options have their own radio button. Select "Formula" to enter a dynamic "Visibility" or "Read-Only" formula.

#### Clear Value When Hidden

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

The "Clear Value When Hidden" setting controls whether this control's value is immediately cleared when the control (or an enclosing grid or section) becomes hidden:

* **Use default:** inherit from the enclosing grid, section, [Form Settings](form-settings.md#formulas), or the [`oxf.fr.detail.nonrelevant` property](../configuration/properties/form-runner-detail-page.md#clearing-values-of-hidden-controls) (which defaults to keeping values).
* **Yes:** immediately clear this control's value when hidden.
* **No:** keep this control's value when hidden, even if an enclosing section, grid, form setting, or property enables clearing.

<figure><img src="images/control-settings-clear-hidden-value.webp" alt="Clear Value When Hidden" width="579"></figure>

### Explanatory Text

[\[SINCE Orbeon Forms 2019.1\]](../release-notes/orbeon-forms-2019.1.md)

For the Explanatory Text control only, you can modify the text in this location, including making the text dynamic using templates as is the case for the Label, Hint and Help Message.

![Explanatory Text tab](images/fb-control-settings-explanatory-text.webp)

### Label and Hint

\[SINCE Orbeon Forms 2017.2]

In addition to setting a control's label and hint in place in the form area, you can also set and update them in the **Label / Hint / Help** tab. You can switch between plain text and HTML text as well. The "Previous" and "Next" buttons allow quick navigation between controls.

![Label / Hint / Help tab](images/fb-control-settings-label-hint.webp)

#### Label position

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

By default, a control's label is displayed directly **above** its input field inside the same grid cell. You can detach a control's label into a **separate grid cell**—typically to place labels horizontally beside their fields in a compact tabular layout, or to position and align a label independently from its control.

You can switch label positioning in three ways:

* **Per control in Control Settings**: Open **Control Settings → Label / Hint / Help** and choose **Above control** or **Separate cell** under **Label position** (shown in the screenshot above).
* **Per control directly on the canvas**: Hover or select a control (or its detached label cell) and click the quick-action icon in its right overlay toolbar (**Move label to left cell** or **Move label above control**).
* **For an entire grid at once**: Open **Grid Settings** and choose **Move all to left** or **Move all above controls** under **Control labels**, or click the corresponding icons in the grid's left overlay toolbar.

![Selected separate label cell showing its label badge, alignment buttons, and move-label-above action](images/fb-separate-label-cell.webp)

![Grid Settings dialog showing the Control labels setting](images/fb-grid-settings-control-labels.webp)

How separate cell labels behave:

* **Automatic cell placement and merging**: Moving a label to a separate cell reuses an existing empty matching cell immediately to the left if one is available; otherwise, Form Builder automatically splits the control's cell proportionally to carve out a left-hand label cell. Moving the label back **Above control** merges an adjacent left label cell back into the control's cell. All operations support Undo/Redo.
* **Independent layout and alignment**: A separate label cell is marked with a `<control-name> (label)` badge in Form Builder. You can resize, merge, split, or drag it to another cell in the grid, edit its text in place, and configure its horizontal and vertical [cell alignment](container-settings.md#cell-alignment-and-horizontal-control-labels) independently (for example, right-aligned and vertically centered beside single-line inputs, or top-aligned beside a multi-line text area).
* **Full link preservation**: Renaming a control, changing its localization resources, using dynamic template labels, or validating/rendering the form keeps the label semantically linked to its control (including proper `<label for="...">` HTML accessibility at runtime).
* **Availability**: Separate cell labels are available for standard labeled controls inside non-repeated grids and multi-row repeated grids. They are not available for controls without movable labels (such as Buttons or Explanatory Text) or inside single-row repeated grids, where labels are rendered as column headers.

See also [Cell alignment and horizontal control labels](container-settings.md#cell-alignment-and-horizontal-control-labels) for a side-by-side Form Builder and Form Runner example.

#### Automatic hints

[\[SINCE Orbeon Forms 2023.1\]](../release-notes/orbeon-forms-2023.1.md)

For attachment controls, in addition to the hint you provide for the control, Orbeon Forms can add an automatic hint informing the user about attachment constraints.

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

Automatic hints take into account limits configured at any level—per-control validations in the Validations and Alerts tab, [Form Settings](form-settings.md#form-options), and [attachment configuration properties](../configuration/properties/form-runner-attachments.md)—and combine the applicable messages:

* **Maximum file size per file**: for example, *"Files must be under 5 MB."* (omitted when a smaller or equal aggregate size limit already applies).
* **Maximum aggregate attachment size per control**: for example, *"Total file size in control must be under 20 MB."*, updating dynamically as files are attached or removed to show the remaining capacity (for example, *"Total file size in control must be under 20 MB (12.5 MB remaining)."*).
* **Maximum aggregate attachment size per form**: for example, *"Total file size in form must be under 50 MB."*, updating dynamically as files are attached or removed anywhere in the form to show the remaining capacity (for example, *"Total file size in form must be under 50 MB (37.5 MB remaining)."*).
* **Maximum number of files per control**: for example, *"You can attach up to 5 files."*, updating dynamically once files are attached to show how many more files can still be added (for example, *"You can attach up to 5 files (3 remaining)."*).
* **Minimum number of files per control**: for example, *"You must attach at least 2 files."* (static; does not show how many files are still missing).
* **Accepted file types**: for example, *"Only PDF, image files are accepted."*

Automatic hints are disabled by default, and you can enable them for a specific control in the Control Settings dialog, for all controls in a form in the Form Settings dialog, or globally using the property below. A setting other than "Default" in the Control Settings dialog box overrides a setting other than "Use property" in the Form Settings dialog box, which overrides the value of the property below.

```xml
<property 
    as="xs:boolean"
    name="oxf.fr.detail.hint.automatic.*.*"                           
    value="true"/>
```

If you want custom wording or placement for remaining attachment capacity (for example in a custom hint, label, or explanatory text), you can use [template syntax](template-syntax.md) with the [attachment quota XPath functions](../xforms/xpath/extension-form-runner.md#attachment-quota-functions) and [`xxf:format-bytes()`](../xforms/xpath/extension-core.md#xxfformat-bytes). You can also display the form-wide remaining attachment size in the [Form Runner navigation bar](../form-runner/feature/navbar.md#attachment-quota-indicator).

### Help Message

![Help tab](images/fb-control-settings-help.webp)

This allows specifying some help text, which can be plain text or rich text when the "Use HTML" checkbox is selected.

The help message is available at runtime through a help icon positioned next to the control, which opens a pop-up containing the help text.

The help text is localizable.

See also [Improving how we show help messages](https://blog.orbeon.com/2014/01/improving-how-we-show-help-messages.html).

### Dynamic labels, hints and help messages

\[SINCE Orbeon Forms 2018.1]

Controls support _dynamic_ labels, hints, and help messages. This means that, instead of being specified once and for all at form design time, labels, hints and help messages can incorporate dynamic parts such as control values and other custom expressions.

For more, see [Template syntax](template-syntax.md).

### Language selector

[\[SINCE Orbeon Forms 2023.1\]](../release-notes/orbeon-forms-2023.1.md)

When multiple languages are available for the form, a language selector allows selecting the language for which localizable texts are being edited (e.g. Validations and Alerts, Label, Hint, and Help Message) directly from the Control Settings dialog.

![Language selector](images/fb-control-settings-language-selector.webp)

## Horizontal layout for selection controls

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

Several selection controls support a built-in **horizontal layout** directly from **Control Appearance** (in **Control Settings → Basic Settings** or the inline control toolbar **Appearance** dropdown)—replacing the older workaround of adding custom CSS classes manually:

| Control | Horizontal appearance | XForms markup |
|---|---|---|
| Radio Buttons | Horizontal Radio Buttons | `<xf:select1 appearance="full xxf:horizontal">` |
| Checkboxes | Horizontal Checkboxes | `<xf:select appearance="full xxf:horizontal">` |
| Choice Cards (Single Selection) | Horizontal Choice Cards | `<xf:select1 appearance="cards xxf:horizontal">` |
| Choice Cards (Multiple Selection) | Horizontal Choice Cards | `<xf:select appearance="cards xxf:horizontal">` |
| Radio Buttons with "Other" | Horizontal Radio Buttons with "Other" | `<fr:open-select1 appearance="full xxf:horizontal">` |
| Checkboxes with "Other" | Horizontal Checkboxes with "Other" | `<fr:open-select appearance="full xxf:horizontal">` |

On screen, horizontal items wrap cleanly onto multiple lines when needed (and horizontal [Choice Cards](../form-runner/component/choice-cards.md) arrange into a responsive grid). In automatic PDF output (`@media print`), horizontal radio buttons, checkboxes, and open-selection controls remain laid out horizontally.

## Keyboard shortcuts

See [Keyboard shortcuts](keyboard-shortcuts.md).

## See also

* [Control metadata for the Control Settings dialog](metadata.md#control-metadata-for-the-control-settings-dialog)
* [Form Builder Validation](validation.md)
* [Formulas](formulas.md)
* [Template syntax](template-syntax.md)
* Blog posts
  * [Enhanced validation in Form Builder and Form Runner](https://blog.orbeon.com/2013/07/enhanced-validation-in-form-builder-and.html)
  * [Improving how we show help messages](https://blog.orbeon.com/2014/01/improving-how-we-show-help-messages.html)
  * [How the new Form Builder Appearance Selector Works](https://blog.orbeon.com/2015/06/how-new-form-builder-appearance.html)
  * [Improved constraints on attachments uploads](https://blog.orbeon.com/2017/04/improved-constraints-on-attachments.html)
  * [More flexible email senders and recipients](https://blog.orbeon.com/2017/05/more-flexible-email-senders-and.html)
