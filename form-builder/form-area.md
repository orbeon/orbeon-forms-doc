# Form Builder form area

## Introduction

The Form Builder form area is meant to look as much as possible like the published form.

Form Builder is built around a simple layout concept: _sections_ and _grids_. This is a good alternative to:

* absolute positioning, which is rarely appropriate for web forms
* complex dynamic layouts, which often confuse form authors

Form Builder grids follow a flexible 12-column layout (with an option for 24 columns in [Grid Settings](grid-settings.md#number-of-grid-columns)).

![Form Builder and the main form area](images/fb-form-area.webp)

## Sections

### Introduction

Form Builder represents every form as a series of _sections_. A section is a logical grouping of form controls which has a _title_ and an optional _help_. For example, your form may have an "Address" section, and a "Personal Details" section.

Sections are by default presented in order, on top of each other in the page. But when using the [wizard view](../form-runner/feature/wizard-view.md), each top-level section, and optionally the next level of subsections, becomes a wizard page at runtime.

In addition:

* Every form has at least one section.
* There is no maximum number of sections within a form.
* Sections can have _subsections_, which are sections nested within other sections.

### Operations on sections

You can perform the following operations on sections.

* Set the section's localizable title by clicking on it. To select a different language, use the language selector at the top right of the form area.
* Delete the section by clicking on the trashcan icon. If the section contains controls, a confirmation dialog appears.
* Set an optional help message for the section by clicking on the help icon. The help is localizable.
* Set other [section settings](section-settings.md).
* Open or collapse the section by clicking on the arrow to the left of the section title.
* Move the section up or down by clicking on the up/down arrows. These appear as needed if there is more than one section.
* Move the section left or right by clicking on the left/right arrows. These appear as needed if there is more than one section and if it is possible to move a section _into_ another section ("right"), or out of its container section ("left"). This allows making sections _subsections_ of other sections.

## Grids

Each section contains one or more _grids_. A grid is a logical grouping of form controls organized in rows and columns of cells. Unlike sections, a grid doesn't have a title or help.

A grid may be a regular grid or a [repeated grid](repeated-grids.md), which repeats a group of one or more rows. A repeated grid may have from no iteration (or repetition) to any number of repetitions. A repeated grid also has settings, but regular grids do not have settings as of Orbeon Forms 2018.2.

In addition:

* A grid may have any number of rows (but at least one).
* Each grid cell may contain a single form control, or remain empty.
* A grid cell might span multiple rows.
* Unlike a section, a grid does not have a title or properties, except for _repeated grids_ which do have properties.

When your mouse pointer hovers over a grid, the grid boundaries, cells and icons are highlighted.

### The 12-column layout

#### Introduction

By default, every grid uses a 12-column layout on wide displays (and can optionally be switched to a [24-column layout](grid-settings.md#number-of-grid-columns) for denser fluid forms). On narrower displays, grids automatically collapse to a single-column vertical layout (see [Responsive design](../form-runner/feature/responsive-design.md)).

#### Operations

You can perform the following operations on grids:

* Add or delete grid rows using the row toolbar on the left of each row.
* Reorder rows or grids via drag-and-drop handles.
* Expand or shrink grid cells horizontally (spanning columns) or vertically (spanning rows).
* Use the grid action toolbar on the left of the grid to:
  * Open the [Grid Settings](grid-settings.md) dialog (cogwheel icon)
  * Delete the entire grid (minus icon)
  * Move a grid relative to its sibling grids (arrow icons or drag handle)
  * [Cut or copy](cut-copy-paste.md#cut-copy-and-paste-of-grids-and-sections) the entire grid to the clipboard (scissors or copy icons)
  * Switch label placement between top and left

![Grid and row action icons in Form Builder](images/fb-grid-icons.webp)

Expanding or shrinking cells horizontally makes grid cells span _columns_, allowing cells to take any width from 1 up to 12 columns (or up to 24 columns in a 24-column grid):

![Grid cell widths at runtime](../form-runner/images/fr-runtime-grid-cell-widths.webp)

To resize a cell horizontally, drag its vertical cell boundary handle across the column guides into adjacent empty space:

![Dragging cell boundaries horizontally across the 12-column grid](images/fb-grid-12-columns.webp)

You can also expand or shrink cells vertically so they span multiple _rows_—useful when placing a taller control such as a radio-button group or text area next to multiple shorter rows:

![Expanding a grid cell vertically across rows](images/fb-grid-drag-vertical.webp)

#### Undoing operations

Destructive operations do not ask for confirmation; instead, they are added to the Undo stack so you can undo them from the toolbox or via keyboard shortcuts. See [Undo and redo](undo-redo.md).

## Grid cells and controls

Each grid cell can contain a single form control, or no control at all. Some controls, by default, take the entire width of the cell. This includes text fields and text areas. In such cases, to size the control, you can make the cell wider or narrower.

If a control is present, the following actions related to the control are possible:

* **Set control label:**
  * Click on the label.
  * A control's label appears on top of the control. It is intended to provide a descriptive label for the form control.
  * Examples: "First Name", "Street", "Phone Number".
* **Set control hint:**
  * Click on the hint.
  * A control's hint usually appears under the control. It is intended to provide a short indication to the form user of how to fill-out the form control.
  * Examples: "Your first name", "Date in mm/dd/yyyy format".
* **Set control default value:**
  * Simply enter text or select a value.
  * You can also set a calculated initial value from the ["Control Settings" dialog](control-settings.md).
* **Edit the control's items:**
  * Click on the "Edit Items" icon or text to open the [Choices editor](itemset-editor.md) (for selection controls only).

When your mouse pointer hovers over a grid cell containing a control, some icons allowing for further actions appear:

* **Move or Copy Control icon:**
  * \[SINCE Orbeon Forms 2017.2]
  * This handle lets you drag and drop the control to another grid cell. Press the _shift_ key before you start the drag & drop motion to create a copy of the current control in the target cell, instead of moving it there.
* **Delete Control icon:**
  * This deletes the control, removing all the information associated with the control including validation properties.
* **Control Settings icon:**
  * This opens the ["Control Settings" dialog](control-settings.md).
* **Expand/shrink icons:**
  * These expand and shrink the cell horizontally or vertically if possible.

## In-place editing

Form Builder allows you to edit certain text information in-place. This just means that text appears as it would in the published form, and is editable when you click on it.

To edit such text:

* Click on the text (or placeholder text).
* A text field appears.
* Enter the text.
* Use the "Enter" key or click outside the text field to commit the change.

To indicate that the text is editable, it highlights when the mouse hovers over it.

This mechanism is how you edit:

* section titles
* control labels
* control hints
* explanation texts

## See also

* Blog post: [The 12-column layout](https://blog.orbeon.com/2018/05/the-12-column-layout.html)
* Blog post: [Resizing cells with drag & drop in Form Builder](https://blog.orbeon.com/2018/10/resizing-cells-with-drag-drop-in-form.html)
* [Form editor](form-editor.md)
* [Toolbox](toolbox.md)
* [Buttons bar](buttons-bar.md)
* [Section settings](section-settings.md)
* [Repeated grids](repeated-grids.md)
* [Responsive design](../form-runner/feature/responsive-design.md)
