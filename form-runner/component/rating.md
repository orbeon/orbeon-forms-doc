# Star Rating component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The `fr:rating` component provides an interactive, keyboard-accessible star rating control for surveys, product feedback, and evaluations, storing the selected integer rating.

<figure><img src="../images/control-rating.webp" alt="Star Rating component" width="285"></figure>

## XForms usage

```xml
<fr:rating ref="satisfaction" max="5" show-value="true" allow-clear="true">
    <xf:label>Overall Satisfaction</xf:label>
</fr:rating>
```

## Parameters and configuration properties

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `max` | `xs:integer` | `5` | Number of stars displayed. |
| `show-value` | `xs:boolean` | `true` | Show the numeric rating alongside the stars (e.g. `4 / 5`). |
| `allow-clear` | `xs:boolean` | `true` | Allow users to clear their selection by clicking the currently active star again. |

Defaults can be overridden via `oxf.xforms.xbl.fr.rating.<param>.*.*`.

## See also

* [Scale](scale.md)
* [Range Slider](range.md)
