# Hyperlink component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The `fr:hyperlink` component is an output control that renders a clickable link from a static URL or a dynamic XPath formula (or bound data value), making it easy to surface reference links, external dashboards, or dynamically constructed URLs directly inside a form.

<figure><img src="../images/control-hyperlink.webp" alt="Hyperlink component" width="440"></figure>

## XForms usage

```xml
<fr:hyperlink ref="reference-url" open-in-new-tab="true">
    <xf:label>Documentation Link</xf:label>
</fr:hyperlink>
```

## Parameters and configuration properties

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `href` | `xs:string` | `""` | Optional target URL (can be an Attribute Value Template or formula). When omitted, uses the bound value. |
| `open-in-new-tab` | `xs:boolean` | `true` | When `true`, opens the link in a new browser tab (`target="_blank"` with `rel="noopener noreferrer"`). |

```xml
<property
    as="xs:boolean"
    name="oxf.xforms.xbl.fr.hyperlink.open-in-new-tab.*.*"
    value="true"/>
```

## See also

* [Web Address (URL)](url.md)
* [Explanatory Text](explanation.md)
