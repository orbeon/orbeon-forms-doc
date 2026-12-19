# Form Builder toolbox

## Introduction

The Form Builder toolbox sits on the left side of the form editor and is organized into three parts:

* **Top icon bar:** quick access to [Form Settings](form-settings.md), [Controls Overview](controls-overview.md), [cut/copy/paste](cut-copy-paste.md), and [undo/redo](undo-redo.md).
* **Controls tab:**
  * **Form structure:** New Section, New Grid, and New Repeated Grid, plus a search button (`⌘K`/`⌃K`) to open the [Quick-Insert Command Palette](quick-control-search.md).
  * **Form controls:** built-in form fields grouped into categories (Text, Number, Date and Time, Selection, International, US, Attachments, Signatures & Consent, Buttons, and Utility), followed by any published [section templates](section-templates.md).
* **Advanced tab:** form-level tools organized into **Form** (Form Settings, Controls Overview, Check Form, Pull Published Version…), **Access & Workflow** (Permissions, Workflow and Permissions, Buttons, Processes), **Output & Messages** (Email Templates, Confirmation Page, PDF Templates, Messages), **Actions & Services** (Actions, HTTP Services, Database Services), and **Developer & Tools** (XML Schema, Edit Source, Reload Toolbox, Keyboard Shortcuts).

<figure><img src="images/fb-toolbox-2026.webp" alt="Form Builder toolbox showing the top icon bar and the Controls tab" width="240"></figure>

Depending on your browser window height, scroll inside the toolbox to view additional control groups and tools.

## Configuration of the toolbox

The toolbox can be configured via:

* [Properties](../configuration/properties/form-builder.md#toolbox): for selecting and ordering the components that show in the toolbox.
* [Component metadata](metadata.md): for the component names.

## Cut, copy and paste

See [Cut, copy and paste](cut-copy-paste.md).

## Undo and redo

See [Undo and redo](undo-redo.md).

## Reloading the toolbox

The "Reload Toolbox" button is located in the **Advanced** tab (under **Developer & Tools**), alongside other form-level tools such as Form Settings, Controls Overview, Check Form, and **Pull Published Version…** ([\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md), see [Pulling published forms back into Form Builder](publishing.md#pulling-published-forms-back-into-form-builder)).

<figure><img src="images/fb-toolbox-advanced.webp" alt="Advanced tab in Form Builder toolbox" width="240"></figure>

Clicking **Reload Toolbox** reloads all the components in the toolbox. After reloading:

* The list of controls in the toolbox updates to reflect changes to the [`oxf.fb.toolbox.group` properties](../configuration/properties/form-builder.md#groups-of-controls).
* The [section templates](section-templates.md) libraries update.
* The list of all available (published) _versions_ of section templates is updated.
* The currently-selected versions of section templates used in your form, if still available, are updated to reflect their latest published version.

For more, see [Versioning of section templates](section-templates.md#versioning-of-section-templates).

## Form structure

<figure><img src="images/fb-toolbox-form-structure.webp" alt="Form structure controls" width="215"></figure>

### New Section button

Pressing this button inserts a new section into the form. The section is inserted after the currently selected section, that is the section containing the currently selected control.

After insertion, the new section has an empty title. You can change the section title by clicking on it.

### New Grid button

Pressing this button inserts a new grid into the form. The grid is inserted after the currently selected grid within the currently selected section, that is the section and grid containing the currently selected control.

### New Repeated Grid button

Pressing this button inserts a new repeated grid into the form. The grid is inserted after the currently selected grid within the currently selected section (the section and grid containing the currently selected control).

See also [Repeated grids](repeated-grids.md). You can also switch a regular grid to be repeated; see [Repeat settings](repeat-settings.md).

## Form controls

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

The Controls Toolbox has been reorganized into **10 logical categories** to accommodate the expanded library of form controls, while Actions and Services have moved into dedicated dialogs under the **Advanced** tab. You can also search and insert any control type from anywhere on the canvas via the [Quick-Insert Command Palette](quick-control-search.md) (`⌘K`/`⌃K`) or the empty-cell `+` picker.

| Category | Built-in Controls |
| --- | --- |
| **Text Controls** | Input Field, Plain Text Area, [Autosize Text Area](../form-runner/component/autosize-textarea.md), [Formatted Text Area](../form-runner/component/rich-text-editor.md), [Markdown](../form-runner/component/markdown.md), Password Field, [Masked Input](../form-runner/component/masked-input.md), [Character Counter](../form-runner/component/character-counter.md), [Content Filter](../form-runner/component/content-filter.md), [Clipboard Copy](../form-runner/component/clipboard-copy.md), [Web Address (URL)](../form-runner/component/url.md), [Tags](../form-runner/component/tags-input.md), [Segmented Code Input](../form-runner/component/code-input.md) |
| **Number Controls** | [Number](../form-runner/component/number.md), [Numeric Stepper](../form-runner/component/number-stepper.md), [Currency](../form-runner/component/currency.md), [Percentage](../form-runner/component/percentage.md), [Quantity](../form-runner/component/quantity.md), [Range Slider](../form-runner/component/range.md) |
| **Date and Time** | [Date](../form-runner/component/date.md), [Dropdown Date](../form-runner/component/dropdown-date.md), [Fields Date](../form-runner/component/fields-date.md), [Month/Year & Year](../form-runner/component/year-and-month-year.md), [Time](../form-runner/component/time.md), [Date and Time](../form-runner/component/date-and-time.md), [Date Range](../form-runner/component/date-range.md), [Partial / Approximate Date](../form-runner/component/partial-date.md), [Duration](../form-runner/component/duration.md), [Timestamp](../form-runner/component/timestamp.md) |
| **Selection Controls** | [Dropdown & Dynamic Dropdown](../form-runner/component/static-dynamic-dropdown.md) (native or searchable, single or multiple selection, open selection, and [suggestions from existing records](../form-runner/component/static-dynamic-dropdown.md#suggest-values-from-existing-records)), Radio Buttons (vertical/horizontal, [Segmented Buttons](../form-runner/component/segmented-buttons.md), [Choice Cards](../form-runner/component/choice-cards.md), and [with "Other"](../form-runner/component/open-select1.md)), Checkboxes (vertical/horizontal, [Scrollable Checkboxes](../form-runner/component/box-select.md), Choice Cards, and with "Other"), [Single Checkbox](../form-runner/component/checkbox-input.md), [Toggle Switch](../form-runner/component/switch-input.md), [Yes/No Answer](../form-runner/component/yesno-input.md), [Color](../form-runner/component/color.md), [Star Rating](../form-runner/component/rating.md), [Linear Scale](../form-runner/component/scale.md) |
| **International Controls** | Email Address, [Phone Number](../form-runner/component/phone.md), [Country](../form-runner/component/country.md), [IBAN](../form-runner/component/iban.md), [LEI](../form-runner/component/lei.md), [ISIN](../form-runner/component/isin.md) |
| **US Controls** | [US State](../form-runner/component/us-state.md), [US SSN](../form-runner/component/us-ssn.md), [US EIN](../form-runner/component/us-ein.md) |
| **Attachments** | [File Attachment (single & multiple)](../form-runner/component/attachment.md), [Image Attachment (single & multiple)](../form-runner/component/image-attachment.md), [Video Attachment](../form-runner/component/video-attachment.md), [Audio Attachment](../form-runner/component/audio-attachment.md), [Static Image](../form-runner/component/image.md), [Static Video](../form-runner/component/video.md), [Static Audio](../form-runner/component/audio.md), [Image Annotation](../form-runner/component/image-annotation.md) |
| **Signatures & Consent** | [Handwritten Signature](../form-runner/component/handwritten-signature.md), [Typed Signature](../form-runner/component/typed-signature.md), [Agreement Checkbox](../form-runner/component/agreement-checkbox.md) |
| **Buttons** | Standard Button, Link Button |
| **Utility Controls** | [Explanatory Text](../form-runner/component/explanation.md), Calculated Value, [Hyperlink](../form-runner/component/hyperlink.md), [QR Code](../form-runner/component/qr-code.md), [Barcode](../form-runner/component/barcode.md), [Hidden Field](../form-runner/component/hidden.md) |

To add a control to your form, simply click on the control. The following insertion logic is implemented:

* If the currently selected grid cell is empty, the control is inserted there.
* Otherwise, if the cell to the right of the currently selected grid cell is empty, the control is inserted there.
* Otherwise, if the control is the last control of the grid, a new grid row is inserted and the control is inserted in the first cell of the new row.
* Otherwise, the controls in the toolbox are disabled and you cannot insert a new control.

## Drag and drop of controls

Once a form control is inserted into the form, you can drag it to a different grid cell in the form: simply click on the arrow icon that shows when you hover over the grid cell, and drag it to the new location.

[\[SINCE Orbeon Forms 2022.1\]](../release-notes/orbeon-forms-2022.1.md)

You can also drag a control directly from the toolbox to a grid cell in the form.

### Text Controls

<figure><img src="images/fb-toolbox-text-controls.webp" alt="Text controls" width="215"></figure>

| Name                    | Description                                    |
| ----------------------- | ---------------------------------------------- |
| **Input Field**         | single-line input field                        |
| **Plain Text Area**     | multi-line plain text area                     |
| **Formatted Text Area** | formatted text area (AKA Rich Text Editor)     |
| **Password Field**      | input field that hides the characters you type |

The controls appear like this at design time:

![](images/text-controls-design-time.png)

### Utility Controls

<figure><img src="images/fb-toolbox-utility-controls.webp" alt="Utility controls" width="215"></figure>

| Name                 | Description                                                                                                                                                                                         |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Explanatory Text** | Explanatory text which does not capture a value ([blog post](https://blog.orbeon.com/2015/04/adding-explanatory-text-to-your-forms.html))                                                           |
| **Calculated Value** | Like most other controls, this control has a label and hint, but unlike most controls it is not used to enter a value. Instead, it just _shows_ a value, either fixed or calculated with a formula. |
| **Hidden Field**     | This control supports most features of regular controls, but doesn't show in the form at runtime. See [Hidden field component](../form-runner/component/hidden.md).                                 |

### Typed Controls

<figure><img src="images/fb-toolbox-number-controls.webp" alt="Number controls" width="215"></figure>

| Name                | Description                                                                                                                                                           |
|---------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Number**          | number field with formatting, validation and rounding                                                                                                                 |
| **Email Address**   | text field which validates that the content is an email address                                                                                                       |
| **Currency**        | US dollar currency                                                                                                                                                    |
| **Country**         | country selector, see [Country](../form-runner/component/country.md) [\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)                                                                     |
| **Phone Number**    | phone number field with country calling-code selector, formatting, and validation, see [Phone Number](../form-runner/component/phone.md) [\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md) |
| **US Phone Number** | US phone number with automatic formatting                                                                                                                             |
| **US State**        | US state selector                                                                                                                                                     |

The controls appear like this at design time:

![](images/typed-controls-design-time.png)

### Date and time Controls

<figure><img src="images/fb-toolbox-datetime-controls.webp" alt="Date and time controls" width="215"></figure>

| Name              | Description                                  |
| ----------------- | -------------------------------------------- |
| **Date**          | date field with date picker                  |
| **Time**          | time field                                   |
| **Date and Time** | combined date and time field                 |
| **Dropdown Date** | date chooser which uses dropdown menus       |
| **Fields Date**   | date chooser which uses separate text fields |

The controls appear like this at design time:

![](images/date-time-controls-design-time.png)

### Selection Controls

<figure><img src="images/fb-toolbox-selection-controls.webp" alt="Selection controls" width="215"></figure>

| Name                           | Selection | Description                                                  |
| ------------------------------ | --------- | ------------------------------------------------------------ |
| **Dropdown Menu**              | single    | dropdown menu                                                |
| **Dropdown with "Other"**      | single    | dropdown menu with "Other" option to enter a custom option, see [Open selection component](../form-runner/component/open-select1.md) |
| **Radio Buttons**              | single    | radio buttons                                                |
| **Radio Buttons with "Other"** | single    | radio buttons with "Other" option to enter a custom option, see [Open selection component](../form-runner/component/open-select1.md) |
| **Checkboxes**                 | multiple  | checkboxes                                                   |
| **Scrollable Checkboxes**      | multiple  | scrollable checkboxes                                        |
| **Yes/No Answer**              | single    | a simple "Yes" or "No" choice                                |
| **Dynamic Data Dropdown**      | single    | dynamic dropdown bound to a REST service                     |
| **Dynamic Multiselect**        | multiple  | dynamic multiple selection bound to a REST service, see [Dynamic Multiselect](../form-runner/component/static-dynamic-dropdown.md#dynamic-multiselect) [\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md) |
| **Autocomplete**               | single    | autocompletion                                               |

You edit the choices of most selection controls with the [Choices editor](itemset-editor.md).

The controls appear like this at design time:

![](images/selection-controls-design-time.png)

### Attachment Controls

<figure><img src="images/fb-toolbox-attachment-controls.webp" alt="Attachment controls" width="215"></figure>

| Name                          | Description                                                                                                                                                                                                                                                                        |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Single File Attachment**    | <p>- file which can be attached to the form at design time or at runtime<br>- the file can also be replaced or downloaded once attached</p>                                                                                                                                        |
| **Multiple File Attachments** | <p>- files which can be attached to the form at design time or at runtime<br>- the files can also be replaced or downloaded once attached</p>                                                                                                                                        |
| **Image Attachment**          | <p>- image which can be attached to the form at design time or at runtime<br>- the image can also be changed at runtime once attached</p>                                                                                                                                          |
| **Image**                     | <p>- image attached to the form at design time<br>- it is not possible to change the image at runtime</p>                                                                                                                                                                          |
| **Image Annotation**          | <p>- image which can be attached to the form at design time or at runtime<br>- the image can then be annotated with graphic objects<br>- see also the <a href="https://blog.orbeon.com/2013/08/new-image-annotation-control.html">blog post</a></p>                                |
| **Handwritten Signature**     | signature drawn with a mouse or touch screen                                                                                                                                                                                                                                       |

The controls appear like this at design time:

![](images/attachment-controls-design-time.png)

Here is an example of an attachment control with multiple selection enabled:

<figure><img src="../form-runner/images/control-attachment-multiple.webp" alt="The attachment control with multiple selection enabled" width="420"></figure>

This is the Handwritten Signature control (which of course you usually leave blank at design time):

![](images/signature-design-time.png)

### Button Controls

<figure><img src="images/fb-toolbox-button-controls.webp" alt="Button controls" width="215"></figure>

| Name            | Description                |
| --------------- | -------------------------- |
| **Button**      | standard button            |
| **Link Button** | button appearing as a link |

Buttons do not allow entering data, and by default do nothing significant, but they can be used to trigger actions with the Actions Editor.

_NOTE: Buttons do not appear at all in preview mode._

The controls appear like this at design time:

<figure><img src="images/button-controls-design-time.png" alt="" width="272"></figure>

### Choices

Choices (sometimes called options) refer to the items which are part of a selection control such as a dropdown menu or checkboxes.

For more, see the [Itemset Editor](itemset-editor.md).

### Data dropdown

From the perspective of people who will be filling out your form, the data dropdown works just like a regular dropdown. However, the data in the dropdown comes from a service. For instance, imagine you have a list to select a state and that you don't want to hard code the list of states in the form, either for convenience, or because the subset of selectable states is dynamic:

1. Insert a data dropdown field.
2. Click on the cogwheel to bring up a _Control Settings_ dialog, similar to the one shown to the right.
3. In the _Resource URI_, enter the address of an HTTP service that returns the data you want to use to populate the dropdown. In most cases, the URL will look like `http://your-host/your-service`. If the address you specify starts with a `/`, it is relative to the Orbeon Forms web app, which allows you to access a service you might have implemented in Orbeon Forms with XPL. For this example, let's assume your service returns a list of states that looks like:

```xml
<states>
    <state abbreviation="AK" name="Alaska"/>
    <state abbreviation="AL" name="Alabama"/>
    <state abbreviation="AR" name="Arkansas"/>
    ...
</states>
```

4. In the _Items_ field, enter an XPath expression that returns one node per state. In this case, it will be: `/states/state`.
5. For each state (_item_), specify an expression relative to the node returning the label (shown to users in the dropdown) and the value (stored in the data). In this case, those expressions will be, respectively: `@name` and `@abbreviation`.

If the data in the dropdown depends on a value entered by users in another form field, you can pass that value to the service as a request parameter. For instance, let's say that in addition to the _State_ dropdown, you have a _City_ dropdown where you want to list all the cities in the currently selected state. If the service is at `/xforms-sandbox/service/zip-cities` and takes a request parameter `state-abbreviation`, assuming you named your _State_ field `state`, in the _Resource URI_ enter:

```
/xforms-sandbox/service/zip-cities?state-abbreviation={$state}
```

_Limitation: you can't yet use a variable as shown in the above example, to refer to another field's value. Instead, if the control is in the same section use `{../state}`. If in a different section with name other-section, use `{../../other-section/state}`. See_ [_#431_](https://github.com/orbeon/orbeon-forms/issues/431)_._

### Autocomplete

The autocomplete control is a single item selection control that loads a list of suggestions from a service. It takes the same _Resource URI_, _Items_, _Label_, and _Value_ configuration parameters as the \[Data dropdown control]\[46]. You may want to pass the value of other controls to the service, but you'll always want to pass the currently typed value, as the suggestions should depend on what users typed so far. You access the currently typed value with `$fr-search-value`, as in the following example:

```
/xforms-controls/services/countries?country-name={`encode-for-uri($fr-search-value)}
```

## Keyboard shortcuts

See [Keyboard shortcuts](keyboard-shortcuts.md).

## See also

* [Form editor](form-editor.md)
* [Form area](form-area.md)
* [Buttons bar](buttons-bar.md)
* [Section templates](section-templates.md)
* [Documented XBL components](../form-runner/component/)
* [XBL components](../xforms/xbl/)
* [Form Builder toolbox properties](../configuration/properties/form-builder.md#toolbox)
* [Component metadata](metadata.md): for the component names.
* Blog post: [The new Multiple File Attachments control](https://blog.orbeon.com/2020/05/the-new-multiple-file-attachments.html)
* Blog post: [Copying and pasting across forms](https://blog.orbeon.com/2020/06/copying-and-pasting-across-forms.html)
