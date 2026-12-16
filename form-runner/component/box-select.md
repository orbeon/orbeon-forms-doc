# Scrollable Checkboxes (Box Select) component

## Overview

The `fr:box-select` component (available in Form Builder as **Scrollable Checkboxes**) displays a multiple-selection checkbox list inside a fixed-height scrollable box. It is useful when a form has many selectable options and you want to prevent the checklist from expanding the vertical length of the page.

<figure><img src="../images/control-box-select.webp" alt="Scrollable Checkboxes component" width="285"></figure>

## XForms usage

```xml
<fr:box-select ref="topics">
    <xf:label>Topics of Interest</xf:label>
    <xf:item><xf:label>Forms</xf:label><xf:value>forms</xf:value></xf:item>
    <xf:item><xf:label>Workflows</xf:label><xf:value>workflows</xf:value></xf:item>
</fr:box-select>
```

Or using `xf:select` with `appearance="scroll"`.

## See also

* [Static and dynamic dropdown](static-dynamic-dropdown.md)
* [Choice Cards](choice-cards.md)
* [Open selection](open-select1.md)
