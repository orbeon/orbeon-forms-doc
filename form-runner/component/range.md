# Range Slider component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The `fr:range` component renders an interactive numeric slider for selecting a value within a bounded interval, with optional live value readout, prefix/suffix formatting, and visible endpoint labels.

<figure><img src="../images/control-range.webp" alt="Range Slider component" width="440"></figure>

## XForms usage

```xml
<fr:range
    ref="confidence"
    start="0"
    end="100"
    step="5"
    suffix="%"
    show-value="true"
    show-endpoints="true">
    <xf:label>Confidence Level</xf:label>
</fr:range>
```

## Parameters and configuration properties

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `start` | `xs:decimal` | `0` | Minimum value of the slider. |
| `end` | `xs:decimal` | `100` | Maximum value of the slider. |
| `step` | `xs:decimal` | `1` | Step increment between selectable values. |
| `prefix` | `xs:string` | `""` | Optional prefix shown before the displayed value (e.g. `$`). |
| `suffix` | `xs:string` | `""` | Optional suffix shown after the displayed value (e.g. `%`). |
| `show-value` | `xs:boolean` | `true` | Display the currently selected numeric value alongside the slider. |
| `show-endpoints` | `xs:boolean` | `false` | Display the `start` and `end` values beneath the slider track. |

Defaults can be overridden via `oxf.xforms.xbl.fr.range.<param>.*.*`.

## See also

* [Scale](scale.md)
* [Star Rating](rating.md)
* [Numeric Stepper](number-stepper.md)
