# Masked Input component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The `fr:masked-input` component guides and validates structured text entry—such as account numbers, product codes, license plates, or reference identifiers—by enforcing a pattern mask as the user types.

<figure><img src="../images/control-masked-input.webp" alt="Masked Input component" width="440"></figure>

Key features:

* **Live formatting as you type**: Automatically inserts literal separators (such as hyphens, spaces, or slashes) and restricts each character position according to the configured mask.
* **Server-side and client-side validation**: Validates entered values against the mask pattern so malformed data cannot be submitted.
* **Form Builder configuration**: Configure the mask pattern directly in **Control Settings**.

## XForms usage

```xml
<fr:masked-input ref="lot-code" mask="999-9999-9999">
    <xf:label>Lot Code</xf:label>
</fr:masked-input>
```

## Parameters

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `mask` | `xs:string` | `""` | Pattern mask specifying allowed character positions and literal separators (for example `999-9999-9999` or `AA-9999`). |

## See also

* [Segmented Code Input](code-input.md)
* [Form Builder validation](../../form-builder/validation.md)
