# Choice Cards component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The **Choice Cards** components (`fr:cards-select1` for single selection and `fr:cards-select` for multiple selection) render options as large, clickable visual cards—supporting both vertical and horizontal layouts as well as optional choice hints/descriptions—making key decisions easier to scan and tap on desktop and touch devices.

![Single and Multiple Choice Cards components](../images/control-choice-cards.webp)

## XForms usage

Single selection:

```xml
<xf:select1 ref="plan" appearance="cards xxf:horizontal">
    <xf:label>Subscription Plan</xf:label>
    <xf:item>
        <xf:label>Standard</xf:label>
        <xf:hint>Core features for small teams</xf:hint>
        <xf:value>standard</xf:value>
    </xf:item>
    <xf:item>
        <xf:label>Enterprise</xf:label>
        <xf:hint>SSO, audit logs, and priority support</xf:hint>
        <xf:value>enterprise</xf:value>
    </xf:item>
</xf:select1>
```

Multiple selection uses `<xf:select appearance="cards">` (or `appearance="cards xxf:horizontal"` for a horizontal grid layout). In Form Builder, switch between vertical and horizontal Choice Cards via **Control Appearance** (see [Horizontal layout for selection controls](../../form-builder/control-settings.md#horizontal-layout-for-selection-controls)).

## See also

* [Segmented Buttons](segmented-buttons.md)
* [Open selection](open-select1.md)
* [Form Builder choices editor](../../form-builder/itemset-editor.md)
