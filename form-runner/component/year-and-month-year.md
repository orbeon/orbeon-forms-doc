# Year and Month/Year components

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

Orbeon Forms provides three lightweight controls for capturing year-only or month-and-year values—such as graduation years, vehicle model years, or card expiration dates—without asking the user for a day of the month:

* **Month / Year (`fr:dropdown-month-year`)**: Paired month and year dropdowns storing an `xs:gYearMonth` value (e.g. `2026-09`).
* **Year (`fr:year`)**: Dedicated 4-digit year text input storing an `xs:gYear` value (e.g. `2026`).
* **Dropdown Year (`fr:dropdown-year`)**: Year dropdown selector storing an `xs:gYear` value.

![Month/Year, Year, and Dropdown Year components](../images/control-year-month-year.webp)

## XForms usage

```xml
<fr:dropdown-month-year ref="card-expiration">
    <xf:label>Expiration Date</xf:label>
</fr:dropdown-month-year>

<fr:year ref="graduation-year">
    <xf:label>Graduation Year</xf:label>
</fr:year>

<fr:dropdown-year ref="model-year">
    <xf:label>Model Year</xf:label>
</fr:dropdown-year>
```

## Configuration properties

```xml
<property
    as="xs:integer"
    name="oxf.xforms.xbl.fr.dropdown-month-year.start-year.*.*"
    value="1970"/>
<property
    as="xs:integer"
    name="oxf.xforms.xbl.fr.dropdown-year.start-year.*.*"
    value="1970"/>
```

## See also

* [Partial / Approximate Date](partial-date.md)
* [Dropdown date](dropdown-date.md)
* [Date](date.md)
