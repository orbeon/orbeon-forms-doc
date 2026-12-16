# Duration component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The `fr:duration` component captures structured time durations—such as days, hours, minutes, and seconds—and stores the result as a standard ISO 8601 `xs:dayTimeDuration` value (for example `PT2H30M`).

<figure><img src="../images/control-duration.webp" alt="Duration component" width="191"></figure>

## XForms usage

```xml
<fr:duration ref="elapsed-time" fields="hours minutes">
    <xf:label>Duration</xf:label>
</fr:duration>
```

## Parameters and configuration properties

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `fields` | `xs:string` | `hours minutes` | Space-separated duration segments to display (any combination of `days`, `hours`, `minutes`, `seconds`). |

```xml
<property
    as="xs:string"
    name="oxf.xforms.xbl.fr.duration.fields.*.*"
    value="hours minutes"/>
```

## See also

* [Time](time.md)
* [Date Range](date-range.md)
