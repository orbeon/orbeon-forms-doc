# Scale component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The `fr:scale` component renders a numbered Likert or opinion scale (such as `1` to `5` or `0` to `10` for NPS surveys) with optional customizable endpoint labels.

<figure><img src="../images/control-scale.webp" alt="Scale component" width="285"></figure>

## XForms usage

```xml
<fr:scale
    ref="likelihood"
    start="1"
    end="5"
    start-label="Not likely"
    end-label="Very likely"
    allow-clear="true">
    <xf:label>How likely are you to recommend us?</xf:label>
</fr:scale>
```

## Parameters and configuration properties

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `start` | `xs:integer` | `1` | Starting integer of the scale. |
| `end` | `xs:integer` | `5` | Ending integer of the scale. |
| `start-label` | `xs:string` | `""` | Descriptive label displayed at the lower end of the scale. |
| `end-label` | `xs:string` | `""` | Descriptive label displayed at the upper end of the scale. |
| `allow-clear` | `xs:boolean` | `true` | Allow clearing an existing selection. |

Defaults can be overridden via `oxf.xforms.xbl.fr.scale.<param>.*.*`.

## See also

* [Star Rating](rating.md)
* [Range Slider](range.md)
