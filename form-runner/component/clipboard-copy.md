# Clipboard Copy component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The `fr:clipboard-copy` component (available in Form Builder as the **With Copy Button** appearance on Text Field, Plain Text Area, and Calculated Value controls) adds a one-click copy-to-clipboard button beside a field so users can copy reference numbers, URLs, tokens, or generated text without manually highlighting it.

<figure><img src="../images/control-clipboard-copy.webp" alt="Clipboard Copy appearance on an input field" width="440"></figure>

## XForms usage

Attach the `clipboard-copy` appearance to an `xf:input`, `xf:textarea`, or `xf:output` control:

```xml
<xf:output ref="tracking-code" appearance="clipboard-copy">
    <xf:label>Tracking Code</xf:label>
</xf:output>
```

## See also

* [Character counter](character-counter.md)
* [Content filter](content-filter.md)
