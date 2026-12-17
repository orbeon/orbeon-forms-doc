# US phone number component

{% hint style="info" %}
Starting with [Orbeon Forms 2026.1](../../release-notes/orbeon-forms-2026.1.md), use the [Phone Number](phone.md) (`fr:phone`) component instead, which supports both US and international phone numbers. The `fr:us-phone` component remains supported for backward compatibility in existing forms.
{% endhint %}

## What it does

This component represents a US phone number. It:

<figure><img src="../images/control-us-phone.webp" alt="US Phone Number component" width="296"></figure>

- *validates* the stored format to make sure it contains exactly 10 digits.
- *removes* all `()*-[].#/'': ` characters from the input string before storing the value.
- *formats* the value as `(123) 456-7890` when displaying the value, but only if the stored value is only made of digits.

## See also

- [Phone Number](phone.md)
- [US Employer Identification Number (EIN)](us-ein.md)
- [US Social Security Number (SSN)](us-ssn.md)
- [US State](us-state.md)