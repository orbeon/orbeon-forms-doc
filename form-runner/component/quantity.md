# Quantity component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The `fr:quantity` component pairs a formatted numeric input with a selectable unit of measure—such as weight (`kg`, `g`, `lb`, `oz`), length, volume, temperature (`°C`, `°F`, `K`), or custom domain units—in a single unified control.

<figure><img src="../images/control-quantity.webp" alt="Quantity component" width="375"></figure>

Key features:

* **Built-in unit presets and custom units**: Choose from standard physical unit presets (such as `mass`, `length`, `temperature`, `volume`, `data-size`) or specify a custom unit list.
* **Optional live unit conversion**: Enable `convert-on-unit-change` to automatically convert the entered number when the user switches units.
* **Full numeric formatting**: Inherits decimal/grouping separators, decimal precision, rounding, and field alignment options from the [Number component](number.md).

## XForms usage

```xml
<fr:quantity
    ref="weight"
    unit-preset="mass"
    default-unit="kg"
    convert-on-unit-change="true">
    <xf:label>Weight</xf:label>
</fr:quantity>
```

## Parameters and configuration properties

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `unit-preset` | `xs:string` | `mass` | Built-in unit family preset (e.g. `mass`, `length`, `temperature`, `volume`, `data-size`). |
| `units` | `xs:string` | `""` | Explicit subset of units to expose from the preset. |
| `custom-units` | `xs:string` | `""` | Custom unit definitions when built-in presets do not cover your domain. |
| `default-unit` | `xs:string` | `""` | Default selected unit when no unit is present in the data. |
| `convert-on-unit-change` | `xs:boolean` | `false` | When `true`, automatically converts the numeric value when the user selects a different compatible unit. |
| `digits-after-decimal` | `xs:integer` | `""` | Fixed number of decimal digits to display. |
| `decimal-separator` | `xs:string` | `.` | Decimal separator character. |
| `grouping-separator` | `xs:string` | `,` | Thousands grouping separator character. |
| `round-when-formatting` | `xs:boolean` | `false` | Round value when formatting for display. |
| `round-when-storing` | `xs:boolean` | `false` | Round value when storing in XML data. |
| `field-align` | `xs:string` | `""` | Text alignment inside the numeric input (`left` or `right`). |

All parameters can be overridden globally or per form with `oxf.xforms.xbl.fr.quantity.<param>.*.*`.

## See also

* [Number](number.md)
* [Percentage](percentage.md)
* [Numeric Stepper](number-stepper.md)
