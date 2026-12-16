# Partial / Approximate Date component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The `fr:partial-date` component captures incomplete or approximate dates when an exact calendar day is unknown—such as historical dates, employment start periods, medical history, or harvest seasons. Users can choose the precision they know (year only, year and month, or full date) and optionally qualify uncertain dates (such as *approximate* or *uncertain*) or enter date intervals.

<figure><img src="../images/control-partial-date.webp" alt="Partial / Approximate Date component" width="283"></figure>

## XForms usage

```xml
<fr:partial-date
    ref="incident-date"
    precisions="day month year"
    allow-qualifiers="true">
    <xf:label>Date of Event</xf:label>
</fr:partial-date>
```

## Parameters and configuration properties

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `precisions` | `xs:string` | `day month year` | Space-separated precision levels users may select (`day`, `month`, `year`). |
| `allow-qualifiers` | `xs:boolean` | `false` | Allow uncertainty/approximation qualifiers (for example, approximate `~` or uncertain `?` EDTF qualifiers). |
| `allow-intervals` | `xs:boolean` | `false` | Allow capturing a partial-date interval (start/end). |
| `min-year` / `max-year` | `xs:integer` | `""` | Optional minimum and maximum allowed years. |
| `today-highlight` | `xs:boolean` | `true` | Highlight today's date in the calendar picker. |
| `output-format` | `xs:string` | `""` | Optional custom read-only output format. |

Defaults can be overridden via `oxf.xforms.xbl.fr.partial-date.<param>.*.*`.

## See also

* [Year and Month/Year](year-and-month-year.md)
* [Date](date.md)
* [Date Range](date-range.md)
