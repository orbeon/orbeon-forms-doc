# Tags Input component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The `fr:tags-input` component lets users enter and manage multiple short tags, labels, or keywords displayed as removable chips.

<figure><img src="../images/control-tags-input.webp" alt="Tags Input component" width="440"></figure>

Key features:

* **Keyboard-friendly entry**: Type a tag and press Enter (or comma) to add it as a chip; remove chips with a click or Backspace.
* **Validation and limits**: Optionally cap the maximum number of tags, enforce a validation type or regex pattern per tag, and collapse long lists of tags cleanly.

## XForms usage

```xml
<fr:tags-input ref="keywords" max-tags="10">
    <xf:label>Keywords</xf:label>
</fr:tags-input>
```

## Parameters

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `max-tags` | `xs:integer` | `""` | Optional maximum number of tags allowed. |
| `validation-type` | `xs:string` | `""` | Optional built-in validation type applied to each tag (for example email addresses). |
| `pattern` | `xs:string` | `""` | Optional regular expression that each individual tag must match. |
| `collapsible` | `xs:boolean` | `false` | When `true`, allows long tag lists to collapse compactly. |

## See also

* [Static and dynamic dropdown](static-dynamic-dropdown.md)
