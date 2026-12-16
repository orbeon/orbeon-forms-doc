# Autosize Text Area component

## Availability

Available in Form Builder as the **Autosize** appearance on Plain Text Area controls.

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md) `fr:autosize-textarea` uses native CSS `field-sizing: content` for smooth, dependency-free vertical auto-expansion.

## Overview

The `fr:autosize-textarea` component automatically grows and shrinks a multi-line plain text area as the user types, eliminating inner scrollbars for longer entries while keeping empty fields compact.

<figure><img src="../images/control-autosize-textarea.webp" alt="Autosize Text Area component" width="440"></figure>

## XForms usage

```xml
<xf:textarea ref="comments" appearance="xxf:autosize">
    <xf:label>Comments</xf:label>
</xf:textarea>
```

You can also combine `xxf:autosize` with other text area appearances such as `character-counter` or `content-filter`:

```xml
<xf:textarea ref="comments" appearance="xxf:autosize character-counter">
    <xf:label>Comments</xf:label>
</xf:textarea>
```

## See also

* [Markdown Text Area](markdown.md)
* [Formatted Text / Rich Text Editor](rich-text-editor.md)
* [Character counter](character-counter.md)
