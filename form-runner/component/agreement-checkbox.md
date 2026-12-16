# Agreement Checkbox component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The `fr:agreement-checkbox` component provides a dedicated consent and attestation checkbox—such as accepting terms of service, certifying accuracy of submitted information, or confirming privacy acknowledgments—where the checkbox must be checked to pass validation when required.

<figure><img src="../images/control-agreement-checkbox.webp" alt="Agreement Checkbox component" width="440"></figure>

## XForms usage

```xml
<fr:agreement-checkbox ref="terms-accepted">
    <xf:label>I certify that the information provided is accurate and complete.</xf:label>
</fr:agreement-checkbox>
```

## See also

* [Typed Signature](typed-signature.md)
* [Handwritten signature](handwritten-signature.md)
* [Checkbox input](checkbox-input.md)
