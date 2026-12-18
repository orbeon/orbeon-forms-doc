# Quick control search & quick-insert palette

## Availability

* Quick control search: [\[SINCE Orbeon Forms 2021.1\]](../release-notes/orbeon-forms-2021.1.md)
* Quick-insert command palette & empty-cell `+` picker: [\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

## Rationale

In large forms, finding an existing field or inserting one of Form Builder's dozens of control types by scrolling through the toolbox can slow you down. The **Quick-Insert Command Palette** lets you search and insert any control type or jump directly to any existing control in your form from the keyboard.

## Keyboard shortcuts

Open the command palette with either shortcut:

* `⌘K` / `⌘J` (macOS)
* `⌃K` / `⌃J` (Windows and Linux)

<figure><img src="images/fb-quick-insert.webp" alt="Form Builder quick-insert command palette" width="524"></figure>

Start typing to filter both:

* **Control types from the toolbox**: Press Enter to insert the selected control into the currently focused cell (or next available cell).
* **Existing controls in the form**: Select a control to scroll straight to it and highlight it—or hold/select the **Open Settings Dialog** option to open its [Control Settings](control-settings.md) immediately.

## Empty-cell `+` picker

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

You can also click the **`+`** button inside any empty grid cell directly on the Form Builder canvas to open a searchable inline control picker and insert a control right in place.

## See also

* Blog post: [Quickly navigate to fields in large forms](https://blog.orbeon.com/2022/06/navigate-to-fields-in-large-forms.html)
* [Keyboard shortcuts](keyboard-shortcuts.md)
* [Form Builder toolbox](toolbox.md)
