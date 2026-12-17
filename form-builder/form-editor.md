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
* **Right**: Starting in [Orbeon Forms 2026.1](../release-notes/orbeon-forms-2026.1.md), a collapsible **Outline view** showing sections and grids for rapid navigation in large forms, alongside a right tool rail for toggling the toolbar, cell badges, single-section focus mode, and the [AI Assistant](ai-assistant.md).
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
* **Outline view & single-section focus**: Jump across sections and grids from the Google Docs–style right outline panel, or isolate a single section while editing so surrounding sections stay out of the way.
* **In-place form title editing**: Edit the form title directly on the canvas without opening Form Settings.
* **Clickable formula icon badges**: Visual badges on controls show at a glance when visibility, read-only, calculated, or validation formulas are configured; clicking a badge opens [Control Settings](control-settings.md) directly to the relevant tab and field.
* **Smooth section expand/collapse animations**: Sections animate smoothly when collapsed or expanded.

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
