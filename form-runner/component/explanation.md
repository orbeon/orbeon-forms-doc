# Explanatory Text component

## Overview

The `fr:explanation` component displays formatted, localized explanatory prose, instructions, or dynamic summaries inside a form without capturing user input. It supports rich HTML formatting and [Form Builder template syntax](../../form-builder/template-syntax.md) to interpolate live values from other controls in the form.

![Explanatory Text component](../images/control-explanation.webp)

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md) Newly inserted Explanatory Text controls default to not persisting an empty element in form data.

## XForms usage

```xml
<fr:explanation ref="intro-text">
    <xf:alert/>
    <fr:text mediatype="text/html">&lt;p&gt;Please review your details before submitting.&lt;/p&gt;</fr:text>
</fr:explanation>
```

## See also

* [Form Builder template syntax](../../form-builder/template-syntax.md)
* [Hyperlink](hyperlink.md)
