# Form Builder Process Editor

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

## Overview

The **Process Editor** lets form authors configure form-specific [Form Runner processes](../form-runner/advanced/buttons-and-processes/README.md) visually inside Form Builder—without hand-editing XML properties in `properties-local.xml`. The same visual Process Editor is also integrated into the [Configuration page](../configuration/configuration-ui.md) for configuring global, application, or profile-level processes.

![Form Builder Process Editor dialog](images/fb-process-editor.webp)

## Opening the Process Editor

In Form Builder:

1. Open the **Advanced** tab of the toolbox.
2. Click **Processes** (or press `O` then `R`).

## Visual and Code tabs

Each process can be authored in either of two synchronized views:

* **Visual**: Add, edit, and reorder process steps using a categorized searchable action picker (covering validation, saving, sending, emailing, navigation, confirmation, and calling sub-processes via **Call Process**), with drag-and-drop step reordering, conditional `if` / `else` branches, grouped steps, and structured fields for action parameters.
* **Code**: Inspect or edit the underlying [simple process syntax](../form-runner/advanced/buttons-and-processes/syntax.md) directly with syntax highlighting, syntax checking, formatting, and one-click copy, then switch back to Visual mode.

For example, the built-in `save-final` process in **Visual** mode:

![Built-in save-final process in the Visual tab](images/fb-process-editor-save.webp)

And the same `save-final` process in the synchronized **Code** tab:

![Built-in save-final process in the Code tab](images/fb-process-editor-code.webp)

## Encrypted secrets in `send()` headers

When configuring a [`send()`](../form-runner/advanced/buttons-and-processes/actions-form-runner-send.md) action inside the Process Editor, you can select an encrypted secret managed in the Configuration page directly from the header **Secret** picker instead of hardcoding API tokens in the form definition. See [Encrypted configuration secrets](../configuration/advanced/secrets.md).

## Allowed sub-processes

When editing processes in Form Builder, the **Call Process** sub-process dropdown and validation only allow processes defined in the form itself and property-defined processes permitted by [`oxf.fr.detail.process.allowed-processes.*.*`](../configuration/properties/form-runner-allowed-processes.md).

## See also

* [Allowed processes callable from forms](../configuration/properties/form-runner-allowed-processes.md)
* [Form Builder Buttons Editor](buttons-editor.md)
* [Form Runner buttons and processes](../form-runner/advanced/buttons-and-processes/README.md)
* [Form Runner simple process syntax](../form-runner/advanced/buttons-and-processes/syntax.md)
* [Configuration page](../configuration/configuration-ui.md)
