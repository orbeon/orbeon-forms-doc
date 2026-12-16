# Toggle Switch component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The `fr:switch-input` component renders a modern boolean on/off toggle switch as an alternative to a single checkbox, storing a standard `xs:boolean` (`true` or `false`) value.

<figure><img src="../images/control-switch-input.webp" alt="Toggle Switch component" width="216"></figure>

## XForms usage

```xml
<fr:switch-input ref="enable-notifications">
    <xf:label>Email notifications</xf:label>
</fr:switch-input>
```

Or using `xf:input` bound to an `xs:boolean` node with `appearance="switch"`.

## See also

* [Checkbox input](checkbox-input.md)
* [Yes/No answer](yesno-input.md)
* [Agreement Checkbox](agreement-checkbox.md)
