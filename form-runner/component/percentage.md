# Percentage component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The `fr:percentage` component provides a dedicated numeric input pre-configured with a `%` suffix add-on, number formatting, and decimal validation.

<figure><img src="../images/control-percentage.webp" alt="Percentage component" width="440"></figure>

## XForms usage

```xml
<fr:percentage ref="discount-rate">
    <xf:label>Discount Rate</xf:label>
</fr:percentage>
```

## Parameters and configuration properties

`fr:percentage` shares the formatting parameters of [Number](number.md) (`prefix`, `suffix` defaulting to `%`, `digits-after-decimal`, `decimal-separator`, `grouping-separator`, `round-when-formatting`, `round-when-storing`, and `field-align`), configurable via `oxf.xforms.xbl.fr.percentage.<param>.*.*`.

## See also

* [Number](number.md)
* [Currency](currency.md)
* [Quantity](quantity.md)
