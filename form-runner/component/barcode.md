# Barcode component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The `fr:barcode` component is an output control that dynamically renders a machine-readable 1D barcode from form data or a calculated value—both on screen and in generated PDF documents—useful for inventory SKUs, lot numbers, shipping labels, and document tracking IDs.

<figure><img src="../images/control-barcode.webp" alt="Barcode component" width="560"></figure>

## XForms usage

```xml
<fr:barcode
    ref="sku"
    format="CODE128"
    height="60"
    show-value="true">
    <xf:label>Item Barcode</xf:label>
</fr:barcode>
```

## Parameters

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `content` | `xs:string` | `""` | Optional text or expression to encode (when omitted, encodes the bound value). |
| `format` | `xs:string` | `CODE128` | Barcode symbology (e.g. `CODE128`, `CODE39`, `EAN13`, `UPCA`, `ITF`). |
| `height` | `xs:integer` | `""` | Bar height in pixels. |
| `module-width` | `xs:decimal` | `""` | Width of the narrowest bar module. |
| `show-value` | `xs:boolean` | `true` | Render the human-readable encoded value below the bars. |

## See also

* [QR Code](qr-code.md)
