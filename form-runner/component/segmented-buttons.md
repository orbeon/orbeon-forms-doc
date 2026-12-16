# Segmented Buttons component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The `fr:segmented-select1` component presents a compact set of mutually exclusive options as joined pill/segmented buttons—ideal for 2 to 5 short choices (such as mode switches, priority levels, or billing intervals).

<figure><img src="../images/control-segmented-buttons.webp" alt="Segmented Buttons component" width="285"></figure>

## XForms usage

```xml
<fr:segmented-select1 ref="priority">
    <xf:label>Priority</xf:label>
    <xf:item><xf:label>Low</xf:label><xf:value>low</xf:value></xf:item>
    <xf:item><xf:label>Medium</xf:label><xf:value>medium</xf:value></xf:item>
    <xf:item><xf:label>High</xf:label><xf:value>high</xf:value></xf:item>
</fr:segmented-select1>
```

Or using `xf:select1` with `appearance="segmented"`.

## See also

* [Choice Cards](choice-cards.md)
* [Yes/No answer](yesno-input.md)
