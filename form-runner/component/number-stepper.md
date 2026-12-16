# Numeric Stepper component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The `fr:number-stepper` component provides a numeric input paired with **−** and **+** buttons so users can increment or decrement values (such as quantities, attendee counts, or scores) by a configurable step without typing.

<figure><img src="../images/control-number-stepper.webp" alt="Numeric Stepper component" width="296"></figure>

## XForms usage

```xml
<fr:number-stepper ref="attendees" step="1">
    <xf:label>Number of Attendees</xf:label>
</fr:number-stepper>
```

## Parameters and configuration properties

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `step` | `xs:decimal` | `1` | Amount added or subtracted when clicking `+` or `−`. |
| `prefix` / `suffix` | `xs:string` | `""` | Optional prefix or suffix add-on text. |
| `digits-after-decimal` | `xs:integer` | `""` | Fixed number of decimal digits to display. |
| `decimal-separator` | `xs:string` | `.` | Decimal separator character. |
| `grouping-separator` | `xs:string` | `,` | Thousands grouping separator character. |
| `round-when-formatting` / `round-when-storing` | `xs:boolean` | `false` | Rounding behavior on display and storage. |
| `field-align` | `xs:string` | `""` | Text alignment inside the field. |

All parameters can be configured globally or per form via `oxf.xforms.xbl.fr.number-stepper.<param>.*.*`.

## See also

* [Number](number.md)
* [Range Slider](range.md)
* [Quantity](quantity.md)
