# Color Selector component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The `fr:color` component lets users pick a color using a unified swatch palette and custom color picker—sharing the same palette architecture used by [Image Annotation](image-annotation.md) and the [Formatted Text / Rich Text Editor](rich-text-editor.md). Selected values are stored as hexadecimal color strings (e.g. `#3b5bdb`).

<figure><img src="../images/control-color.webp" alt="Color Selector component" width="285"></figure>

## XForms usage

```xml
<fr:color ref="brand-color">
    <xf:label>Brand Color</xf:label>
</fr:color>
```

## Parameters and configuration properties

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `color-palette` | `xs:string` | `""` | Optional custom list of swatch hex colors shown in the palette popover. |

```xml
<property
    as="xs:string"
    name="oxf.xforms.xbl.fr.color.color-palette.*.*"
    value=""/>
```

## See also

* [Image annotation](image-annotation.md)
* [Form Runner theme editor](../styling/theme-editor.md)
