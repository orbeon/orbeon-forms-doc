# Date Range component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The `fr:date-range` component captures a coordinated start date and end date inside a single control—ensuring the end date cannot precede the start date and optionally enforcing minimum and maximum span lengths in days.

<figure><img src="../images/control-date-range.webp" alt="Date Range component" width="375"></figure>

## XForms usage

```xml
<fr:date-range ref="travel-dates" min-days="1" max-days="30">
    <xf:label>Travel Dates</xf:label>
</fr:date-range>
```

## Parameters

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `min-days` | `xs:integer` | `""` | Optional minimum allowed span in days between start and end dates. |
| `max-days` | `xs:integer` | `""` | Optional maximum allowed span in days between start and end dates. |
| `output-format` | `xs:string` | `""` | Optional format pattern used when rendering dates in read-only modes. |

## See also

* [Date](date.md)
* [Partial / Approximate Date](partial-date.md)
* [Duration](duration.md)
