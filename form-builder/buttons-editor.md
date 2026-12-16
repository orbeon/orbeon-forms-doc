# Form Builder Buttons Editor

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

## Overview

The **Buttons Editor** lets form authors configure which action buttons appear on a form's Detail page—choosing from standard Form Runner buttons or custom buttons, reordering them, and customizing labels, appearances, and visibility formulas—directly inside Form Builder. The same editor is also available in the [Configuration page](../configuration/configuration-ui.md) under **Detail Page › Buttons**.

![Form Builder Buttons Editor dialog](images/fb-buttons-editor.webp)

## Opening the Buttons Editor

In Form Builder:

1. Open the **Advanced** tab of the toolbox.
2. Click **Buttons** (or press `O` then `B`).

## Capabilities

* **Grouped searchable button picker**: Quickly add predefined Form Runner buttons (such as Save, Submit, Send, PDF, Print, Clear, Wizard Previous/Next, Review, Summary, Close) or define custom buttons tied to processes created in the [Process Editor](process-editor.md).
* **Drag-and-drop and row ordering**: Reorder buttons visually to control their left-to-right order in the Detail page button bar.
* **Per-button configuration**: Configure button visibility and read-only XPath formulas, labels, and appearances.
* **Live preview in Form Test**: Configured buttons appear directly in the [Form Builder Test dialog](web-test.md) (with unsafe side-effect processes suppressed during preview).

## See also

* [Form Builder Process Editor](process-editor.md)
* [Predefined buttons, processes and dialogs](../form-runner/advanced/buttons-and-processes/predefined.md)
* [Configuration page](../configuration/configuration-ui.md)
