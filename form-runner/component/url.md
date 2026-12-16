# Web Address (URL) component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The `fr:url` component provides a dedicated text input control for capturing web addresses (URLs) with built-in URL format validation and appropriate keyboard/browser input semantics.

<figure><img src="../images/control-url.webp" alt="Web Address (URL) component" width="440"></figure>

In read-only modes (such as View mode and PDF output), valid URLs are rendered cleanly as clickable links.

## XForms usage

```xml
<fr:url ref="website">
    <xf:label>Website</xf:label>
</fr:url>
```

## See also

* [Hyperlink](hyperlink.md)
