# Typed Signature component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

This is an Orbeon Forms PE feature.

## Overview

The `fr:typed-signature` component offers a lightweight, accessible signature control where users type their full name to sign, with an optional live cursive signature preview and optional validation against an expected signer name (for example, matching the applicant name entered earlier in the form).

![Typed Signature component](../images/control-typed-signature.webp)

## XForms usage

```xml
<fr:typed-signature
    ref="applicant-signature"
    show-preview="true"
    expected-value="concat($first-name, ' ', $last-name)">
    <xf:label>Typed Signature</xf:label>
</fr:typed-signature>
```

## Parameters and configuration properties

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `show-preview` | `xs:boolean` | `true` | Render a stylized signature preview below the text field as the user types. |
| `expected-value` | `xs:string` | `""` | Optional XPath expression specifying the expected signer name; when non-empty, the entered signature must match it. |

```xml
<property
    as="xs:boolean"
    name="oxf.xforms.xbl.fr.typed-signature.show-preview.*.*"
    value="true"/>
```

## See also

* [Agreement Checkbox](agreement-checkbox.md)
* [Handwritten signature](handwritten-signature.md)
