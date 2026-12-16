# Segmented Code Input component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The `fr:code-input` component renders a row of individual character boxes—ideal for verification codes, one-time passwords (OTPs), PINs, and short structured codes.

<figure><img src="../images/control-code-input.webp" alt="Segmented Code Input component" width="440"></figure>

Key features:

* **Automatic focus advancement**: Typing moves cleanly from box to box, Backspace moves backward, and pasting a full code distributes characters across all boxes.
* **Configurable length, character type, or mask**: Choose a fixed character length and character class (digits, letters, alphanumeric) or provide a pattern mask with visual separators.

## XForms usage

```xml
<fr:code-input ref="verification-code" length="6" character-type="digits">
    <xf:label>Verification Code</xf:label>
</fr:code-input>
```

## Parameters

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `length` | `xs:integer` | `6` | Number of character boxes (when `mask` is not specified). |
| `character-type` | `xs:string` | `""` | Restricts allowed characters per box (such as digits or alphanumeric). |
| `mask` | `xs:string` | `""` | Optional mask pattern supporting grouped character segments and literal separators. |

## See also

* [Masked Input](masked-input.md)
