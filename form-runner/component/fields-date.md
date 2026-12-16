# Fields Date component

## Overview

The `fr:fields-date` component renders three separate numeric fields for **Month**, **Day**, and **Year** (ordered according to the configured date format), making it fast for keyboard-heavy data entry—such as dates of birth—without opening a calendar popup. It stores a standard ISO `xs:date` value (`YYYY-MM-DD`).

<figure><img src="../images/control-fields-date.webp" alt="Fields Date component" width="296"></figure>

## XForms usage

```xml
<fr:fields-date ref="birth-date">
    <xf:label>Date of Birth</xf:label>
</fr:fields-date>
```

Or using `xf:input` with `appearance="fields"` bound to an `xs:date` node:

```xml
<xf:input ref="birth-date" appearance="fields">
    <xf:label>Date of Birth</xf:label>
</xf:input>
```

## See also

* [Date](date.md)
* [Dropdown date](dropdown-date.md)
* [Partial / Approximate Date](partial-date.md)
