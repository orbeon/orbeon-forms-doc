# Form Builder form settings

## Introduction

Some settings apply to the entire form definition. You access these settings with the "Form Settings" wrench icon on the top right of Form Builder. The General Settings also show initially when creating a new form definition.

## General Settings

General settings allow you to set the following form definition metadata:

* Application name
* Form name
* Form title in the current language
* Form description in the current language
* Profile [\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md): assign a [property profile](../configuration/properties/property-profiles.md) to this form definition to share and reuse configuration properties
* Form Thumbnail [\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md): upload or remove a thumbnail image for the form (displayed in the Landing page, the New Form template picker, and—when enabled via [`oxf.fr.detail.show-thumbnail.*.*`](../configuration/properties/form-runner-detail-page.md#form-thumbnail) or [`oxf.fr.summary.show-thumbnail.*.*`](../configuration/properties/form-runner-summary-page.md#form-thumbnail)—in Form Runner Detail and Summary page headers)
* Configurable required title/description & New Form wizard steps [\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md): administrators can require form title (`oxf.fb.form-title.required.*.*`) or description (`oxf.fb.form-description.required.*.*`) and customize New Form wizard steps (`oxf.fb.new-form.wizard-steps`, defaulting to `templates general-settings`)
* Autosave & oversave protection [\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md): Form Builder supports autosave and compares canonical form hashes so unchanged forms do not create redundant revisions
* Visual PDF Header/Footer Editor [\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md): configure automatic PDF headers and footers visually (see [Automatic PDF header and footer configuration](../form-runner/feature/pdf-automatic-header-footer.md#visual-pdf-header-and-footer-editor))

![General Settings](images/fb-form-settings-general.webp)

[\[SINCE Orbeon Forms 2020.1\]](../release-notes/orbeon-forms-2020.1.md)

The description can optionally use rich text.

![Form description with rich text](form-settings/fb-general-html.webp)

## Form Options

\[SINCE Orbeon Forms 2016.2]

Form options include options which apply to the entire form definition.

![Form Options](images/fb-form-settings-options.webp)

* Singleton Form
  * Enable or disable singleton form behavior.
  * See [Singleton Form](../form-runner/advanced/singleton-form.md)
* Allow use as form template
  * [\[SINCE Orbeon Forms 2024.1\]](../release-notes/orbeon-forms-2024.1.md)
  * When this is checked, this form can be used as a template for new forms.
  * The default is unchecked.
* Simple Data Migration
  * \[SINCE Orbeon Forms 2018.2]
  * For details, see [Simple data migration](../form-runner/feature/simple-data-migration.md).
* Grid Tab Order
  * [\[SINCE Orbeon Forms 2023.1\]](../release-notes/orbeon-forms-2023.1.md)
  * Use property: use the [`oxf.xforms.xbl.fr.grid.tab-order` property](../configuration/properties/form-runner-detail-page.md#grid-tab-order)
  * For details, see [Grid Tab Order](grid-settings.md#grid-tab-order) in the Grid Settings dialog.
* Maximum Attachment Size per File
  * \[SINCE Orbeon Forms 2017.1]
  * Use property: use the [`oxf.fr.detail.attachment.max-size-per-file` property](../configuration/properties/form-runner-attachments.md#maximum-attachment-size)
  * Other: the maximum size allowed in bytes
* Maximum Aggregate Attachment Size
  * \[SINCE Orbeon Forms 2017.1]
  * Use property: use the [`oxf.fr.detail.attachment.max-size-aggregate-per-form` property](../configuration/properties/form-runner-attachments.md#maximum-aggregate-attachment-size-forms)
  * Other: the maximum size allowed in bytes
* Maximum Number of Files
  * [\[SINCE Orbeon Forms 2025.1\]](../release-notes/orbeon-forms-2025.1.md)
  * Use property: use the [`oxf.fr.detail.attachment.max-files-per-control` property](../configuration/properties/form-runner-attachments.md#maximum-number-of-files-controls)
  * Other: the maximum number of files allowed per multiple file attachment control
* Allowed File Types
  * \[SINCE Orbeon Forms 2017.1]
  * Use property: use the [`oxf.fr.detail.attachment.mediatypes` property](../configuration/properties/form-runner-attachments.md#allowed-file-types)
  * Other: a space-separated list of mediatypes or wildcard mediatypes
* Use Automatic Hints
  * [\[SINCE Orbeon Forms 2023.1\]](../release-notes/orbeon-forms-2023.1.md)
  * Use property: use the `oxf.fr.detail.hint.automatic.*.*` property
  * Yes/No: show or don't show the automatic hints for all controls on this form
  * For details, see [Automatic hints](control-settings.md#automatic-hints)

Here is how hints appear depending on the type of control they are associated with:

![Hints](../form-runner/images/placeholder-and-inline-hints.png)

## Time Window

![Time Window](images/fb-form-settings-time-window.webp)

See [Time Window](form-settings/time-window.md).

## Control Settings

\[SINCE Orbeon Forms 2018.2]

This tab shows settings for specific controls. Those settings apply to all controls on the form except when they are overridden by individual settings in the "Control Settings" dialog.

For example, you can set a "Digits After Decimal" setting global to the form, and then override it on specific number controls as needed.

![Number Control Settings](images/fb-form-settings-controls-number.webp)

![Date Control Settings](images/fb-form-settings-controls-date.webp)

See also the [blog post](https://blog.orbeon.com/2019/03/form-level-and-control-level-settings.html).

## Appearance

### Settings

\[SINCE Orbeon Forms 2018.1] These options are now in a separate tab.

![Appearance](images/fb-form-settings-appearance.webp)

* Browser page layout
  * [\[SINCE Orbeon Forms 2019.2\]](../release-notes/orbeon-forms-2019.2.md)
  * Use property: use the [`oxf.fr.detail.html-page-layout` property](../configuration/properties/form-runner-detail-page.md#html-page-layout)
  * Fixed width: the form sections and grids take a fixed and predefined width of approximately 940px for large displays (the layout becomes responsive for smaller display sizes).
  * Fluid width: the form sections and grids take the entire web browser's viewport size.
* Density
  * [\[SINCE Orbeon Forms 2024.1\]](../release-notes/orbeon-forms-2024.1.md)
  * Use property: use the [`oxf.fr.detail.density` property](../configuration/properties/form-runner-detail-page.md#density)
  * Sets the spacing between elements in the interface, `Compact` being the most compact (default) and `Roomy` being the most spacious.
* Appearance of Control Labels
  * Use property: use the [`oxf.xforms.label.appearance` property](../xforms/controls/input.md#per-form-properties)
  * Inline: labels show inline above the control
* Use Placeholder for Text Fields and Text Areas
  * Labels show inline above the control for most fields.
  * For text, date, and time input fields, labels show as an HTML _placeholder_ within the field when the field is empty.
  * For text areas, labels show as an HTML _placeholder_ within the field when the field is empty. \[SINCE Orbeon Forms 2017.1]
* Appearance of Control Hints
  * Use property: use the `oxf.xforms.hint.appearance` property
  * Inline: hints show inline below the control
  * Tooltips: hints show as tooltips upon mouseover
* Use Placeholder for Text Fields and Text Areas
  * Hints show inline or as tooltips upon mouseover.
  * For text, date, and time input fields, hints show as an HTML _placeholder_ within the field when the field is empty.
  * For text areas, hints show as an HTML _placeholder_ within the field when the field is empty. \[SINCE Orbeon Forms 2017.1]

See also:

* Blog post: [New layout choices for PDF and browser views](https://blog.orbeon.com/2019/11/new-layout-choices-for-pdf-and-browser.html)

### Form Density

[\[SINCE Orbeon Forms 2024.1\]](../release-notes/orbeon-forms-2024.1.md)

Here is how the same form layout looks with the three different form density settings. First, the default "Compact" setting:

![Compact](form-settings/fb-form-density-compact.webp)

Second, the "Comfortable" setting. Notice how the controls are spaced out more:

![Comfortable](form-settings/fb-form-density-comfortable.webp)

Finally, the "Roomy" setting:

![Roomy](form-settings/fb-form-density-roomy.webp)

See also:

* Blog post: [Form Density Setting](https://www.orbeon.com/2024/11/form-density)

## Wizard

![Wizard](images/fb-form-settings-wizard.webp)

For details, see [Wizard View](../form-runner/feature/wizard-view.md).

* Wizard View:
  * Use property: use the [`oxf.fr.detail.view.appearance` property](../form-runner/feature/wizard-view.md#using-a-property)
  * Always or Never: enable or disable the wizard view for this form definition, no matter how the property is configured.
* Wizard Navigation Validation Mode
  * Form Builder setting \[SINCE Orbeon Forms 2018.1]
  * Use property: use the [`oxf.xforms.xbl.fr.wizard.validate` property](../form-runner/feature/wizard-view.md#modes)
  * Free, Lax or Strict: use the given validation mode for this form definition, no matter how the property is configured.
* Wizard Subsections Navigation
  * Form Builder setting \[SINCE Orbeon Forms 2018.1]
  * Use property: use the [`oxf.xforms.xbl.fr.wizard.subsections-nav` property](../form-runner/feature/wizard-view.md#subsections-navigation)
  * Always or Never: enable or disable subsection navigation for this form definition, no matter how the property is configured.
* Wizard Subsections Table of Contents
  * Form Builder setting \[SINCE Orbeon Forms 2018.1]
  * Use property: use the [`oxf.xforms.xbl.fr.wizard.subsections-toc` property](../form-runner/feature/wizard-view.md#visibility-in-the-table-of-contents)
  * "Show subsections for the active section only", "Show subsections for all sections", "Don't show subsections": use the given setting for this form definition, no matter how the property is configured.
* Wizard Table of Contents
  * Form Builder setting [\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)
  * Use property: use the [`oxf.xforms.xbl.fr.wizard.toc.position` property](../form-runner/feature/wizard-view.md#table-of-contents-position)
  * Left, Separate, or None: use the given table of contents position for this form definition, no matter how the property is configured.
  * Replaces the former "Wizard Separate Table of Contents" setting.
* Always Show Wizard Section Status
  * Use property: use the [`oxf.xforms.xbl.fr.wizard.section-status` property](../form-runner/feature/wizard-view.md#section-status)
  * Yes or No: always show or don't show section status in the table of contents.

See also the [blog post](https://blog.orbeon.com/2019/11/new-layout-choices-for-pdf-and-browser.html).

## PDF

[\[SINCE Orbeon Forms 2019.2\]](../release-notes/orbeon-forms-2019.2.md)

![PDF](images/fb-form-settings-pdf.webp)

* PDF page orientation
  * Use property: use the [`oxf.fr.detail.rendered-page-orientation` property](../configuration/properties/form-runner-pdf.md#automatic-pdf-page-size-and-orientation)
  * Portrait: use the portrait (vertical) orientation.
  * Landscape: use the landscape (horizontal) orientation.
* PDF page size
  * Use property: use the [`oxf.fr.detail.rendered-page-size` property](../configuration/properties/form-runner-pdf.md#automatic-pdf-page-size-and-orientation)
  * Letter: US letter size.
  * A4: standard A4 size.
  * Legal: US legal size.
* PDF header and footer
  * [\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)
  * Use property: inherit the effective header and footer configuration from properties.
  * Custom: override headers and footers for this form using the [Visual PDF Header and Footer Editor](../form-runner/feature/pdf-automatic-header-footer.md#visual-pdf-header-and-footer-editor).

See also the [blog post](https://blog.orbeon.com/2019/11/new-layout-choices-for-pdf-and-browser.html).

## Formulas

![Formulas](images/fb-form-settings-formulas.webp)

* Calculations in Read-Only Modes (Review, PDF)
  * [\[SINCE Orbeon Forms 2021.1\]](../release-notes/orbeon-forms-2021.1.md)
  * Use property: use the [`oxf.fr.detail.readonly.disable-calculate` property](../configuration/properties/form-runner-detail-page.md#calculations-in-readonly-modes)
    * the property defaults to `false`, which means that Calculated Value formulas run in readonly modes
  * Enable: Calculated Value formulas run in readonly modes.
  * Disable: Calculated Value formulas do not run in readonly modes.
  * Sometimes calculations should not run in readonly modes, such as the View page. This can now be configured at the form level.
* Clear Hidden Values
  * [\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)
  * Use property: use the [`oxf.fr.detail.nonrelevant` property](../configuration/properties/form-runner-detail-page.md#clearing-values-of-hidden-controls) (which defaults to `keep`, meaning hidden control values are preserved).
  * Yes: immediately clear values of hidden controls, grids, and sections in this form.
  * No: keep values of hidden controls, grids, and sections in this form.
  * This setting can be overridden per section or grid in [Section and Grid Settings](container-settings.md#formulas), or per control in [Control Settings](control-settings.md#formulas).
* Read-Only
  * [\[SINCE Orbeon Forms 2020.1\]](../release-notes/orbeon-forms-2020.1.md)
  * Boolean expression specifying whether the entire form is read-only (not editable).
  * If this field is left blank, then the form is editable.
  * Otherwise, it is editable only if the result of the Boolean expression is `false()`.
* Automatic Calculations Dependencies
  * \[SINCE Orbeon Forms 2018.1]
  * For details, see [Automatic calculations dependencies](../form-runner/feature/automatic-calculations-dependencies.md).

## Summary Page

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

This tab allows you to configure the visibility of form metadata columns (Created, Last Modified, Workflow Stage, Created By, Last Modified By) on the [Summary page](../form-runner/feature/summary-page.md). For each column, you can choose to use the global property, show, or hide the column, and optionally restrict visibility by role.

See [Summary Page](form-settings/summary-page.md).

## About this Form

![About this Form](images/fb-form-settings-about.webp)

### Versions

\[SINCE Orbeon Forms 2018.2]

This area shows relevant Orbeon Forms versions:

* "Created with Version": version with which this form definition was created.
  * _NOTE: This is blank for forms created prior to Orbeon Forms 2018.1._
* "Updated with Versions": versions with which this form definition was updated. This is updated:
  * when saving the form definition
  * when upgrading the form definition from the Form Runner Home page.
* "Current Version": the current Orbeon Forms version.

### Form Statistics

Form statistics show counts of various form elements.

## See also

* [Wizard View](../form-runner/feature/wizard-view.md)
* [Simple data migration](../form-runner/feature/simple-data-migration.md)
* [Automatic calculations dependencies](../form-runner/feature/automatic-calculations-dependencies.md)
* [Summary page configuration](form-settings/summary-page.md)
* Blog posts
  * [New layout choices for PDF and browser views](https://blog.orbeon.com/2019/11/new-layout-choices-for-pdf-and-browser.html)
  * [Improved constraints on attachments uploads](https://blog.orbeon.com/2017/04/improved-constraints-on-attachments.html)
  * [Form-level and control-level settings](https://blog.orbeon.com/2019/03/form-level-and-control-level-settings.html)
