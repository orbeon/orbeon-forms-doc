# Section and grid settings

## Availability

* Sections and repeated grids: \[SINCE Orbeon Forms 3.8 or earlier].
* Non-repeated grids: [\[SINCE Orbeon Forms 2019.1\]](../release-notes/orbeon-forms-2019.1.md).

## Basic settings and formulas

### Overview

![Section Settings](images/fb-section-settings-basic.webp)

### Section or grid name

Each section or grid has a _name_ or identifier, which determines how data is represented in XML. The name specifies an identifier for the section or grid which is unique in the entire form. If no name is explicitly specified, Form Builder assigns a default name, such as "section-1" or "grid-1".

A section or grid name can be changed, provided it doesn't collide with another control name (an error will show otherwise).

[\[SINCE Orbeon Forms 2019.1\]](../release-notes/orbeon-forms-2019.1.md)

See [Renaming of controls and formulas](formulas.md#renaming-of-controls-and-formulas).

### Page breaks

When producing PDF automatically, the "Page break before" checkbox, when enabled, ensures that the given section starts at the top of a new page.

### Custom CSS classes

The "Custom CSS classes" field allows adding CSS classes which will be placed on the control in the resulting HTML. This can be used for custom styling.

See [Control Settings](control-settings.md#custom-css-classes) for more about custom CSS classes.

### Cell alignment and horizontal control labels

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

* **Vertical and horizontal cell alignment**: Align grid cell content vertically (top, middle, bottom) and horizontally (left, center, right, or full width) directly from the cell's overlay toolbar in Form Builder.
* **Horizontal control labels**: Move control labels into separate cells horizontally beside their input fields (or move them back above controls) from **Grid Settings → Control labels** (**Move all to left** / **Move all above controls**), the grid overlay toolbar, or per control via [Control Settings → Label position](control-settings.md#label-position).

In the example below, horizontal control labels are combined with cell alignment: labels sit in right-aligned cells beside their fields, single-line labels and the **Tax exempt** checkbox are vertically centered, the **Billing Address** label stays top-aligned with the first line of the multi-line text area, and the **Verify Address** button is aligned to the bottom-left of its cell:

![Cell alignment and horizontal control labels in Form Builder](images/fb-cell-alignment.webp)

![Rendered form with horizontal control labels and cell alignment in Form Runner](images/fb-cell-alignment-preview.webp)

### Formulas

* **Visibility:** Specifies whether the section or grid is visible. This can be either "Yes" (default), "No", or an XPath formula, in which case the section or grid is visible only if the formula evaluates to `true()`.
* **Read-Only:** Specifies whether the section or grid is read-only (not editable). This can be either "Yes", "No" (default), or an XPath formula, in which case the section or grid is editable only if the formula evaluates to `false()`.
* **Clear Hidden Values:** [\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md) Specifies whether values of controls in this section or grid are immediately cleared when hidden. This can be "Use default" (inherit from the enclosing section, [Form Settings](form-settings.md#formulas), or the [`oxf.fr.detail.nonrelevant` property](../configuration/properties/form-runner-detail-page.md#clearing-values-of-hidden-controls)), "Yes", or "No".

For a section or grid to be visible or editable, all enclosing sections/grids must be visible or editable as well.

XPath expressions are described in more detail in [Formulas](formulas.md).

## Repeat settings

See [Repeat settings](repeat-settings.md).

## Settings specific to sections

See [Section settings](section-settings.md).

## See also

* [Repeat settings](repeat-settings.md)
* [Section settings](section-settings.md)
* [Grid settings](grid-settings.md)
* [Repeated grids](repeated-grids.md)
* [Formulas](formulas.md)
* [Grid component](../form-runner/component/grid.md)
* [Section component](../form-runner/component/section.md)
* [Wizard view](../form-runner/feature/wizard-view.md)
* Blog post: [Dynamic loading of closed sections](https://blog.orbeon.com/2020/04/dynamic-loading-of-closed-sections.html)
