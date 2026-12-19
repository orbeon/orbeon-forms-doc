# Form Builder form editor

## Creating your first form definition

After pressing the "New" button on the [Summary page](summary-page.md), Form Builder opens the **New Form** dialog, where you can either start from a blank form or choose from available [form templates](form-templates.md):

![Choosing a blank form or form template in the New Form dialog](images/fb-new-form-dialog.webp)

You can click **Start Editing** right away to begin designing your form (and set its names later before saving or publishing), or click **Set Form Name…** to provide its identifying details up front:

* **Application Name.** Each form definition has an _application name_ which identifies a group of forms that belong together. In practice, an application name might correspond to a project, or a department, or a company. For example, all forms built by Orbeon have the "orbeon" application name. _NOTE: Depending on your permissions, the application name might have been picked for you already, or you might have the choice of a restricted set of application names._
* **Form Name.** Each form definition also has a _form name_, which identifies a unique form name within a particular application.

![Setting the Application Name, Form Name, and Title for a new form definition](images/fb-new-form-name-dialog.webp)

Both application name and form name must respect a certain format:

* Use letters and optionally numbers and separators like "-" and "\_"
* Start with a letter
* Do not use spaces

_NOTE: One reason for these restrictions is that the names will eventually appear in your browser's URL bar when the form is deployed and it is better to have clean-looking URLs._

For your first form, don't worry too much about those: just enter any name! You can always change these settings later!

You also may enter at this time a form title and description.

## General Form Builder layout

Form Builder's form editor is organized into these main areas:

* **Top navigation bar & mini-toolbar**: Navigation links, Form Builder UI language selector, color scheme selector (light/dark/system), and—starting in [Orbeon Forms 2026.1](../release-notes/orbeon-forms-2026.1.md)—a compact **top mini-toolbar** providing one-click access to common control and container settings without opening a modal dialog.
* **Left**: The [toolbox](toolbox.md) with **Controls** and **Advanced** tabs.
* **Center**: WYSIWYG [form area](form-area.md) where you author your form, edit the form title in place, drag and drop controls/rows/grids/sections, and click formula icon badges directly on controls.
* **Right**: Starting in [Orbeon Forms 2026.1](../release-notes/orbeon-forms-2026.1.md), a collapsible **[Outline view](#outline-view)** showing sections and grids for rapid navigation in large forms, alongside a right tool rail for toggling the [AI Assistant](ai-assistant.md), the Outline panel, the top mini-toolbar, and cell formula/validation badges.
* **Bottom**: Document status icons (including autosave status) and action buttons ([Buttons bar](buttons-bar.md)).

![Form Builder 2026.1 workspace with top mini-toolbar, formula badges, and Outline view](images/fb-workspace-2026.webp)

### Dark mode in Form Builder

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

Form Builder supports full **dark mode**—including the canvas, toolbox, Outline view, and modal dialogs—selectable from the navigation bar color scheme switcher.

![Form Builder in dark mode](images/fb-workspace-dark.webp)

### Workspace highlights in 2026.1

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

* **Top mini-toolbar**: Adjust frequently used control and container settings directly from the top bar.
* **Drag-and-drop for sections, grids, and grid rows**: Reorder sections, grids, and individual grid rows directly on the canvas with visual drop target indicators and unified left row/cell toolbars positioned outside cells so authoring widths match runtime widths.
* **Outline view & single-section focus**: Jump across sections and grids from the right [Outline view](#outline-view), or use [single-section focus](#single-section-focus) to isolate a single section while editing so surrounding sections stay out of the way.
* **In-place form title editing**: Edit the form title directly on the canvas without opening Form Settings.
* **Clickable formula icon badges**: Visual badges on controls show at a glance when visibility, read-only, calculated, or validation formulas are configured; clicking a badge opens [Control Settings](control-settings.md) directly to the relevant tab and field.
* **Smooth section expand/collapse animations**: Sections animate smoothly when collapsed or expanded.

### Outline view

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

The **Outline** panel on the right side of Form Builder displays the full hierarchy of your form's structure so you can navigate and reorganize large, multi-section forms quickly:

![Form Builder Outline view showing sections, nested subsections, section templates, and grids](images/fb-outline-view.webp)

* **Complete container hierarchy**: Lists top-level sections, nested subsections, [section templates](section-templates.md) (puzzle-piece icon), repeated sections and grids (repeat icon), and grids along with their column × row dimensions (such as `12×2`) and container names.
* **Active selection tracking**: Automatically highlights the section and grid containing the currently selected cell on the canvas.
* **Click to jump**: Click any section or grid in the Outline to scroll directly to it on the canvas (automatically exiting [single-section focus](#single-section-focus) if the target lies outside the focused section).
* **Drag-and-drop reorganization**: Drag sections and grids directly inside the Outline panel to reorder them or nest them into other sections, with full undo/redo support.
* **Show or hide anytime**: Toggle the Outline panel from the right tool rail (list icon) or close it with its `×` button; your visibility preference is remembered across sessions.

### Single-section focus

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

When editing a large form with many sections, **single-section focus** lets you temporarily isolate one section (top-level or nested) on the canvas so surrounding sections stay out of the way:

![Form Builder with single-section focus active on the Project contact section](images/fb-section-focus.webp)

* **Entering focus mode**: Hover over any section and click the crosshair icon (**Focus on Section**) in the section's left overlay toolbar. If the section is collapsed, it automatically expands and selects its first cell.
* **What stays visible**: Only the focused section—along with its ancestor container headers and any nested subsections and grids inside it—remains visible on the canvas, and a **Focused on: `<section>`** banner appears at the top of the form area. The [Outline view](#outline-view) continues to display the full form hierarchy.
* **Exiting focus mode**: Click **Show All Sections** in the focus banner, click the crosshair icon (**Exit Section Focus**) again, press `Escape` (when no dialog or text input is active), or jump to a section outside the focused subtree from the Outline view.
* **Authoring aid only**: Single-section focus only affects the Form Builder editor view and does not modify your form's structure, visibility formulas, or runtime behavior.

## The top bar

On the top right corner of the top bar, you can change the Form Builder user interface language by clicking on one of the languages available. Currently, English and French are available. More languages may be added in the future.

Changing the language immediately updates the Form Builder user interface: you do not even need to save your form prior to using this feature.

_NOTE: This feature controls the language of the Form Builder user interface only. For localization of the form definition you are currently editing, see documentation below._

![Form Builder's Top Bar](images/fb-top-bar.webp)

## The buttons bar

See [Buttons bar](buttons-bar.md).

## Keyboard shortcuts

See [Keyboard shortcuts](keyboard-shortcuts.md).

### Other functions

In addition, the bottom bar displays status information, such as whether the current form definition was successfully saved.

## See also

* [Form area](form-area.md)
* [Toolbox](toolbox.md)
* [Buttons bar](buttons-bar.md)
