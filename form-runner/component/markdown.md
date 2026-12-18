# Markdown Text Area component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The `fr:markdown` component provides a lightweight Markdown editor with **Write** and **Preview** tabs, allowing form authors and end users to compose structured text (headings, lists, tables, emphasis, links, blockquotes, code blocks) cleanly without a full HTML rich text editor.

In **Write** mode:

![Markdown Text Area component in Write mode](../images/control-markdown.webp)

In **Preview** mode (showing the formatted content):

![Markdown Text Area component in Preview mode](../images/control-markdown-preview.webp)

Key features:

* **Write and Preview tabs**: Switch seamlessly between editing raw Markdown and previewing the rendered output, with an option to default to **Preview** mode.
* **Formatted output in View and PDF modes**: In read-only modes (including Form Runner View mode and automatic PDF output), the Markdown text is automatically displayed as formatted content rather than raw Markdown.
* **Auto-growing editor**: The text area expands automatically to fit its content.
* **Smart URL pasting**: Pasting a URL over selected text automatically wraps it as a Markdown link.
* **Automatic list continuation**: Pressing Enter inside a bulleted or numbered list automatically starts the next list item.
* **Undo support and safe rendering**: Built-in undo history and sanitized HTML preview rendering.

## XForms usage

```xml
<fr:markdown ref="notes">
    <xf:label>Notes</xf:label>
</fr:markdown>
```

Or using `xf:textarea` with `mediatype="text/markdown"`:

```xml
<xf:textarea ref="notes" mediatype="text/markdown">
    <xf:label>Notes</xf:label>
</xf:textarea>
```

## Parameters and configuration properties

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `initial-mode` | `xs:string` | `write` | Initial tab shown when the form loads: `write` or `preview`. |

```xml
<property
    as="xs:string"
    name="oxf.xforms.xbl.fr.markdown.initial-mode.*.*"
    value="write"/>
```

## See also

* [Formatted Text / Rich Text Editor](rich-text-editor.md)
* [Autosize Text Area](autosize-textarea.md)
