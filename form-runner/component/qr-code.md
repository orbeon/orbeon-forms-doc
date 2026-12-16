# QR Code component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The `fr:qr-code` component is an output control that dynamically generates and renders a crisp, scannable QR code from a bound control value or calculated XPath formula—both in the browser and in generated PDF documents. It is ideal for confirmation numbers, mobile deep links, check-in passes, and asset tracking labels.

<figure><img src="../images/control-qr-code.webp" alt="QR Code component" width="559"></figure>

## XForms usage

```xml
<fr:qr-code
    ref="pass-url"
    size="160"
    error-correction="M"
    show-value="true">
    <xf:label>Check-in QR Code</xf:label>
</fr:qr-code>
```

## Parameters

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `content` | `xs:string` | `""` | Optional XPath expression or text to encode (when omitted, encodes the bound node value). |
| `size` | `xs:integer` | `""` | Rendered square size of the QR code in pixels. |
| `error-correction` | `xs:string` | `M` | QR error correction level: `L` (7%), `M` (15%), `Q` (25%), or `H` (30%). |
| `show-value` | `xs:boolean` | `false` | Display the encoded string beneath the QR code. |

## See also

* [Barcode](barcode.md)
* [Hyperlink](hyperlink.md)
