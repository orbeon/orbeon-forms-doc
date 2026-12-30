# Form Builder toolbox

## Introduction

The Form Builder toolbox sits on the left side of the form editor and is organized into three parts:

* **Top icon bar:** quick access to [Form Settings](form-settings.md), [Controls Overview](controls-overview.md), [cut/copy/paste](cut-copy-paste.md), and [undo/redo](undo-redo.md).
* **Controls tab:**
  * **Form structure:** New Section, New Grid, and New Repeated Grid, plus a search button (`⌘K`/`⌃K`) to open the [Quick-Insert Command Palette](quick-control-search.md).
  * **Form controls:** built-in form fields grouped into categories (Text, Number, Date and Time, Selection, International, US, Attachments, Signatures & Consent, Buttons, and Utility), followed by any published [section templates](section-templates.md).
* **Advanced tab:** form-level tools organized into **Form** (Form Settings, Controls Overview, Check Form, Pull Published Version…), **Access & Workflow** (Permissions, Workflow and Permissions, Buttons, Processes), **Output & Messages** (Email Templates, Confirmation Page, PDF Templates, Messages), **Actions & Services** (Actions, HTTP Services, Database Services), and **Developer & Tools** (XML Schema, Edit Source, Reload Toolbox, Keyboard Shortcuts).

<figure><img src="images/fb-toolbox-2026.webp" alt="Form Builder toolbox showing the top icon bar and the Controls tab" width="229"></figure>

Depending on your browser window height, scroll inside the toolbox to view additional control groups and tools.

## Cut, copy and paste

See [Cut, copy and paste](cut-copy-paste.md).

## Undo and redo

See [Undo and redo](undo-redo.md).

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

The Controls Toolbox is organized into **10 logical categories**, while Actions and Services live in dedicated dialogs under the **Advanced** tab. You can also search and insert any control type from anywhere on the canvas via the [Quick-Insert Command Palette](quick-control-search.md) (`⌘K`/`⌃K`) or the empty-cell `+` picker.

| Category | Built-in Controls |
| --- | --- |
| **Text Controls** | Text Field, Plain Text Area, [Formatted Text Area](../form-runner/component/rich-text-editor.md), [Markdown Text Area](../form-runner/component/markdown.md), Secret Field, [Masked Input](../form-runner/component/masked-input.md), [Web Address (URL)](../form-runner/component/url.md), [Tags](../form-runner/component/tags-input.md), [Code Input](../form-runner/component/code-input.md) |
| **Number Controls** | [Number](../form-runner/component/number.md), [Currency](../form-runner/component/currency.md), [Percentage](../form-runner/component/percentage.md), [Quantity](../form-runner/component/quantity.md), [Slider](../form-runner/component/range.md) |
| **Date and Time** | [Date](../form-runner/component/date.md), [Dropdown Month/Year](../form-runner/component/year-and-month-year.md), [Year](../form-runner/component/year-and-month-year.md), [Time](../form-runner/component/time.md), [Date and Time](../form-runner/component/date-and-time.md), [Date Range](../form-runner/component/date-range.md), [Partial Date](../form-runner/component/partial-date.md), [Duration](../form-runner/component/duration.md), [Timestamp](../form-runner/component/timestamp.md) |
| **Selection Controls** | [Dropdown](../form-runner/component/static-dynamic-dropdown.md), [Dynamic Dropdown](../form-runner/component/static-dynamic-dropdown.md), Radio Buttons, Checkboxes, [Single Checkbox](../form-runner/component/checkbox-input.md), [Toggle Switch](../form-runner/component/switch-input.md), [Color](../form-runner/component/color.md), [Star Rating](../form-runner/component/rating.md), [Linear Scale](../form-runner/component/scale.md) |
| **International Controls** | Email Address, [Phone Number](../form-runner/component/phone.md), [Country](../form-runner/component/country.md), [IBAN](../form-runner/component/iban.md), [LEI](../form-runner/component/lei.md), [ISIN](../form-runner/component/isin.md) |
| **US Controls** | [US State](../form-runner/component/us-state.md), [US SSN](../form-runner/component/us-ssn.md), [US EIN](../form-runner/component/us-ein.md) |
| **Attachments** | [Single File Attachment](../form-runner/component/attachment.md), [Multiple File Attachments](../form-runner/component/attachment.md), [Single Image Attachment](../form-runner/component/image-attachment.md), [Multiple Image Attachments](../form-runner/component/image-attachment.md), [Video Attachment](../form-runner/component/video-attachment.md), [Audio Attachment](../form-runner/component/audio-attachment.md), [Static Image](../form-runner/component/image.md), [Static Video](../form-runner/component/video.md), [Static Audio](../form-runner/component/audio.md), [Image Annotation](../form-runner/component/image-annotation.md) |
| **Signatures & Consent** | [Handwritten Signature](../form-runner/component/handwritten-signature.md) (PE), [Typed Signature](../form-runner/component/typed-signature.md) (PE), [Agreement Checkbox](../form-runner/component/agreement-checkbox.md) |
| **Buttons** | Button (standard styles and Link Button) |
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

<figure><img src="images/fb-toolbox-text-controls.webp" alt="Text controls in Form Builder toolbox" width="215"></figure>

| Name | Description |
| --- | --- |
| **Text Field** | Single-line input field. Optional settings include [Character Counter](../form-runner/component/character-counter.md), [Content Filter](../form-runner/component/content-filter.md), and [Clipboard Copy](../form-runner/component/clipboard-copy.md). |
| **Plain Text Area** | Multi-line plain text area. Optional settings include [Autosize](../form-runner/component/autosize-textarea.md), [Character Counter](../form-runner/component/character-counter.md), [Content Filter](../form-runner/component/content-filter.md), and [Clipboard Copy](../form-runner/component/clipboard-copy.md). |
| **Formatted Text Area** | Rich text editor; see [Formatted Text Area](../form-runner/component/rich-text-editor.md). |
| **Markdown Text Area** | Markdown editor with live preview; see [Markdown](../form-runner/component/markdown.md). |
| **Secret Field** | Input field that masks the characters you type (for passwords or other sensitive values). |
| **Masked Input** | Input field enforcing a custom format mask; see [Masked Input](../form-runner/component/masked-input.md). |
| **Web Address (URL)** | Input field with URL validation and a button to open the link; see [Web Address (URL)](../form-runner/component/url.md). |
| **Tags** | Multi-value tag input; see [Tags](../form-runner/component/tags-input.md). |
| **Code Input** | Segmented verification or PIN code input; see [Segmented Code Input](../form-runner/component/code-input.md). |

The controls appear like this at design time:

![Text Controls at design time](images/text-controls-design-time.webp)

### Number Controls

<figure><img src="images/fb-toolbox-number-controls.webp" alt="Number controls in Form Builder toolbox" width="215"></figure>

| Name | Description |
| --- | --- |
| **Number** | Numeric field with formatting, validation, rounding, alignment, and optional [Numeric Stepper](../form-runner/component/number-stepper.md) appearance; see [Number](../form-runner/component/number.md). |
| **Currency** | Currency field with prefix/suffix formatting; see [Currency](../form-runner/component/currency.md). |
| **Percentage** | Percentage field; see [Percentage](../form-runner/component/percentage.md). |
| **Quantity** | Numeric field paired with a unit selector and optional automatic unit conversion; see [Quantity](../form-runner/component/quantity.md). |
| **Slider** | Range slider for selecting a numeric value within bounds; see [Range Slider](../form-runner/component/range.md). |

The controls appear like this at design time:

![Number Controls at design time](images/number-controls-design-time.webp)

### Date and Time

<figure><img src="images/fb-toolbox-datetime-controls.webp" alt="Date and time controls in Form Builder toolbox" width="215"></figure>

| Name | Description |
| --- | --- |
| **Date** | Date field with date picker, or [Dropdown Date](../form-runner/component/dropdown-date.md), [Fields Date](../form-runner/component/fields-date.md), or native browser appearances; see [Date](../form-runner/component/date.md). |
| **Dropdown Month/Year** | Month and year selector using dropdown menus; see [Month/Year & Year](../form-runner/component/year-and-month-year.md). |
| **Year** | Year input or dropdown selector; see [Month/Year & Year](../form-runner/component/year-and-month-year.md). |
| **Time** | Time field (12-hour, 24-hour, with or without seconds, or native browser appearance); see [Time](../form-runner/component/time.md). |
| **Date and Time** | Combined date and time field; see [Date and Time](../form-runner/component/date-and-time.md). |
| **Date Range** | Start and end date range selector; see [Date Range](../form-runner/component/date-range.md). |
| **Partial Date** | Exact, partial, or approximate date (such as month/year, year, or decade); see [Partial / Approximate Date](../form-runner/component/partial-date.md). |
| **Duration** | Duration input (for example, hours and minutes); see [Duration](../form-runner/component/duration.md). |
| **Timestamp** | Read-only timestamp output; see [Timestamp](../form-runner/component/timestamp.md). |

The controls appear like this at design time:

![Date and Time controls at design time](images/date-time-controls-design-time.webp)

### Selection Controls

<figure><img src="images/fb-toolbox-selection-controls.webp" alt="Selection controls in Form Builder toolbox" width="215"></figure>

| Name | Selection | Description |
| --- | --- | --- |
| **Dropdown** | single / multiple | Static dropdown menu, native or searchable, single or multiple selection, with optional open selection ("Other") and [suggestions from existing records](../form-runner/component/static-dynamic-dropdown.md#suggest-values-from-existing-records); see [Dropdown & Dynamic Dropdown](../form-runner/component/static-dynamic-dropdown.md). |
| **Dynamic Dropdown** | single / multiple | Dropdown populated from a REST service, with optional search (UI or service), paging, multiple selection, and open selection ("Other"); see [Dropdown & Dynamic Dropdown](../form-runner/component/static-dynamic-dropdown.md). |
| **Radio Buttons** | single | Vertical or horizontal radio buttons, [Segmented Buttons](../form-runner/component/segmented-buttons.md), [Choice Cards](../form-runner/component/choice-cards.md), and [with "Other"](../form-runner/component/open-select1.md). |
| **Checkboxes** | multiple | Vertical or horizontal checkboxes, [Scrollable Checkboxes](../form-runner/component/box-select.md), [Choice Cards](../form-runner/component/choice-cards.md), and with "Other". |
| **Single Checkbox** | boolean | Captures `true` or `false` (also available with the [Yes/No Answer](../form-runner/component/yesno-input.md) appearance); see [Single Checkbox](../form-runner/component/checkbox-input.md). |
| **Toggle Switch** | boolean | On/off toggle switch capturing `true` or `false`; see [Toggle Switch](../form-runner/component/switch-input.md). |
| **Color** | single | Color picker; see [Color](../form-runner/component/color.md). |
| **Star Rating** | single | Star rating selector; see [Star Rating](../form-runner/component/rating.md). |
| **Linear Scale** | single | Numeric linear scale selector; see [Linear Scale](../form-runner/component/scale.md). |

You edit the choices of most selection controls with the [Choices editor](itemset-editor.md).

The controls appear like this at design time:

![Dropdown selection controls at design time](images/selection-dropdowns-design-time.webp)

![Single selection controls at design time](images/selection-single-design-time.webp)

![Multiple selection controls at design time](images/selection-multiple-design-time.webp)

![Boolean, rating, and color controls at design time](images/selection-boolean-design-time.webp)

### International Controls

<figure><img src="images/fb-toolbox-international-controls.webp" alt="International controls in Form Builder toolbox" width="215"></figure>

| Name | Description |
| --- | --- |
| **Email Address** | Text field which validates that the content is an email address. |
| **Phone Number** | International phone number field with country calling-code selector, formatting, and validation; see [Phone Number](../form-runner/component/phone.md). |
| **Country** | Country selector; see [Country](../form-runner/component/country.md). |
| **International Bank Account Number (IBAN)** | IBAN field with formatting and validation; see [IBAN](../form-runner/component/iban.md). |
| **Legal Entity Identifier (LEI)** | LEI field with validation; see [LEI](../form-runner/component/lei.md). |
| **International Securities Identification Number (ISIN)** | ISIN field with validation; see [ISIN](../form-runner/component/isin.md). |

The controls appear like this at design time:

![International Controls at design time](images/international-controls-design-time.webp)

### US Controls

<figure><img src="images/fb-toolbox-us-controls.webp" alt="US controls in Form Builder toolbox" width="215"></figure>

| Name | Description |
| --- | --- |
| **US State** | US state selector; see [US State](../form-runner/component/us-state.md). |
| **US Social Security Number (SSN)** | Masked SSN input with validation and reveal option; see [US SSN](../form-runner/component/us-ssn.md). |
| **US Employer Identification Number (EIN)** | Formatted EIN input with validation; see [US EIN](../form-runner/component/us-ein.md). |

The controls appear like this at design time (alongside the legacy [US Phone Number](../form-runner/component/us-phone.md) control, superseded by **Phone Number** under **International Controls**):

![US Controls at design time](images/us-controls-design-time.webp)

### Attachments

<figure><img src="images/fb-toolbox-attachment-controls.webp" alt="Attachment controls in Form Builder toolbox" width="215"></figure>

| Name | Description |
| --- | --- |
| **Single File Attachment** | Single file that can be attached, replaced, or downloaded at design time or runtime; see [File Attachment](../form-runner/component/attachment.md). |
| **Multiple File Attachments** | Multiple files that can be attached, replaced, or downloaded at design time or runtime; see [File Attachment](../form-runner/component/attachment.md). |
| **Single Image Attachment** | Single image that can be attached and changed at design time or runtime; see [Image Attachment](../form-runner/component/image-attachment.md). |
| **Multiple Image Attachments** | Multiple images displayed as a grid or carousel; see [Image Attachment](../form-runner/component/image-attachment.md). |
| **Video Attachment** | Video that can be attached and played at design time or runtime; see [Video Attachment](../form-runner/component/video-attachment.md). |
| **Audio Attachment** | Audio clip that can be attached and played at design time or runtime; see [Audio Attachment](../form-runner/component/audio-attachment.md). |
| **Static Image** | Image attached at design time (cannot be changed at runtime); see [Static Image](../form-runner/component/image.md). |
| **Static Video** | Video attached at design time (cannot be changed at runtime); see [Static Video](../form-runner/component/video.md). |
| **Static Audio** | Audio attached at design time (cannot be changed at runtime); see [Static Audio](../form-runner/component/audio.md). |
| **Image Annotation** | Image that can be annotated with graphic objects and labels; see [Image Annotation](../form-runner/component/image-annotation.md). |

The controls appear like this at design time:

![File attachment controls at design time](images/attachment-files-design-time.webp)

![Image attachment and annotation controls at design time](images/attachment-images-design-time.webp)

![Audio and video controls at design time](images/attachment-audio-video-design-time.webp)

### Signatures & Consent

<figure><img src="images/fb-toolbox-signatures-consent.webp" alt="Signatures and consent controls in Form Builder toolbox" width="215"></figure>

| Name | Description |
| --- | --- |
| **Handwritten Signature** (PE) | Signature drawn with a mouse, stylus, or touch screen; see [Handwritten Signature](../form-runner/component/handwritten-signature.md). |
| **Typed Signature** (PE) | Signature typed by the user and rendered in a script font; see [Typed Signature](../form-runner/component/typed-signature.md). |
| **Agreement Checkbox** | Consent checkbox that must be checked when required; see [Agreement Checkbox](../form-runner/component/agreement-checkbox.md). |

The controls appear like this at design time:

![Signatures and Consent controls at design time](images/signatures-consent-design-time.webp)

### Buttons

<figure><img src="images/fb-toolbox-button-controls.webp" alt="Button controls in Form Builder toolbox" width="215"></figure>

| Name | Description |
| --- | --- |
| **Button** | Action button available in standard styles (Standard, Primary, Inverse, Success, Danger, Warning, Info) or as a Link Button. |

Buttons do not allow entering data, and by default do nothing significant, but they can be used to trigger actions with the Actions Editor.

_NOTE: Buttons do not appear at all in preview mode._

The controls appear like this at design time:

![Button controls at design time](images/button-controls-design-time.webp)

### Utility Controls

<figure><img src="images/fb-toolbox-utility-controls.webp" alt="Utility controls in Form Builder toolbox" width="215"></figure>

| Name | Description |
| --- | --- |
| **Explanatory Text** | Explanatory text that does not capture a value and can include template parameters; see [Explanatory Text](../form-runner/component/explanation.md). |
| **Calculated Value** | Read-only control that displays a fixed or formula-calculated value (with optional borderless or [Clipboard Copy](../form-runner/component/clipboard-copy.md) appearance). |
| **Hyperlink** | Clickable hyperlink bound to a URL value or formula; see [Hyperlink](../form-runner/component/hyperlink.md). |
| **QR Code** | Dynamically generated QR code; see [QR Code](../form-runner/component/qr-code.md). |
| **Barcode** | Dynamically generated barcode; see [Barcode](../form-runner/component/barcode.md). |
| **Hidden Field** | Supports formulas and validations like regular controls without appearing in the form at runtime; see [Hidden Field](../form-runner/component/hidden.md). |

The controls appear like this at design time:

![Utility Controls at design time](images/utility-controls-design-time.webp)

## Keyboard shortcuts

See [Keyboard shortcuts](keyboard-shortcuts.md).

## Configuration of the toolbox

The toolbox can be configured via:

* [Properties](../configuration/properties/form-builder.md#toolbox): for selecting and ordering the components that show in the toolbox.
* [Component metadata](metadata.md): for the component names.

## Reloading the toolbox

The "Reload Toolbox" button is located in the **Advanced** tab (under **Developer & Tools**), alongside other form-level tools such as Form Settings, Controls Overview, Check Form, and **Pull Published Version…** ([\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md), see [Pulling published forms back into Form Builder](publishing.md#pulling-published-forms-back-into-form-builder)).

<figure><img src="images/fb-toolbox-advanced.webp" alt="Advanced tab in Form Builder toolbox" width="229"></figure>

Clicking **Reload Toolbox** reloads all the components in the toolbox. After reloading:

* The list of controls in the toolbox updates to reflect changes to the [`oxf.fb.toolbox.group` properties](../configuration/properties/form-builder.md#groups-of-controls).
* The [section templates](section-templates.md) libraries update.
* The list of all available (published) _versions_ of section templates is updated.
* The currently-selected versions of section templates used in your form, if still available, are updated to reflect their latest published version.

For more, see [Versioning of section templates](section-templates.md#versioning-of-section-templates).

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
