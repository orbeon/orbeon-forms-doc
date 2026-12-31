# Field-level encryption

## Availability

* \[SINCE Orbeon Forms PE 2018.2.2]
* \[SINCE Orbeon Forms PE 2019.1] Encryption of attachments is also supported
* [\[SINCE Orbeon Forms PE 2026.1\]](../release-notes/orbeon-forms-2026.1.md) Re-encryption of attachments and [FIPS 140-3 compliance](../configuration/advanced/fips.md) are supported

## Overview

This feature allows form authors to mark certain fields so any data entered by users in those fields is encrypted when stored in the database. This is typically useful for fields used to capture personal information, also referred to as "personally identifiable information" (PII), "sensitive personal information" (SPI), or "personal information," depending on the context. Encrypting such information can help you with compliance with privacy laws, such as GDPR.

## Marking fields for encryption

In Form Builder, to mark a field for encryption, open the "Control Settings" dialog for that field, go to the **Advanced** tab, and click on the "Encrypt data at rest" checkbox, as done in the screenshot below.

![Checkbox to mark field for encryption](images/fb-field-level-encryption-ssn.webp)

## Configuration

### Setting the encryption password

[\[SINCE Orbeon Forms 2023.1\]](../release-notes/orbeon-forms-2023.1.md) Set the `oxf.fr.field-encryption.password` property to the encryption password to be used for field-level encryption.

```xml
<property
	as="xs:string"
	name="oxf.fr.field-encryption.password"
	value="SET THIS PASSWORD"/>
```

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md) Alternatively, instead of storing `oxf.fr.field-encryption.password` in `properties-local.xml`, you can manage and rotate it through the **Configuration** web UI (`/fr/orbeon/configuration` → **Encryption & Secrets** → **Field-Level Encryption**), where it is stored encrypted in the database under the root key:

* If `oxf.fr.field-encryption.password` is already set in `properties-local.xml`, click **Import to Database** and **Save** to encrypt the existing password in the database without changing it, then remove the plain-text entry from `properties-local.xml` (no database re-encryption required).
* When rotating to a new password in `/fr/orbeon/configuration`, Orbeon Forms automatically stages the previous password as the read-only fallback, reminds you to re-encrypt forms on `/fr/admin`, and provides a **Verify Encrypted Data** check to confirm that all encrypted fields and attachments decrypt with the active password before you clear the fallback password.

See [Encrypted configuration secrets and root key rotation](../configuration/advanced/secrets.md).

{% hint style="warning" %}
The field encryption password must remain stable to ensure that existing encrypted values can be read. If the password is changed or lost, the existing data will no longer be readable.
{% endhint %}

### Changing the encryption password

#### Using the Configuration page

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md) You can rotate the field encryption password directly from the **Configuration** web UI (`/fr/orbeon/configuration` → **Encryption & Secrets** → **Field-Level Encryption**):

1. Make a database backup. This is essential, as re-encryption updates all encrypted data in place, which can result in data loss if something goes wrong during re-encryption.
2. Open `/fr/orbeon/configuration`, go to **Encryption & Secrets** → **Field-Level Encryption**, enter the new encryption password, and click **Save**. Orbeon Forms automatically stages the previous password as a read-only fallback so existing encrypted data remains readable.
3. Go to the [Forms Admin page](../form-runner/feature/forms-admin-page.md#re-encryption) (`/fr/admin`), select the forms containing encrypted fields or attachments, and choose **Operations** → **Re-encrypt form definitions**.
4. Return to `/fr/orbeon/configuration` → **Encryption & Secrets** → **Field-Level Encryption** and click **Verify Encrypted Data** to confirm that all encrypted fields and attachments decrypt with the new active password.
5. Once verification succeeds, clear the staged fallback password and click **Save**.

See also [Encrypted configuration secrets and root key rotation](../configuration/advanced/secrets.md).

#### Using `properties-local.xml`

[\[SINCE Orbeon Forms 2024.1.3\]](../release-notes/orbeon-forms-2024.1.3.md) If you manage `oxf.fr.field-encryption.password` in `properties-local.xml`, you can change the field encryption password using the following procedure:

1. Make a database backup. This is essential, as the following steps will re-encrypt all your data in place, which can result in data loss if something goes wrong during re-encryption.
2. Set `oxf.fr.field-encryption.password.read-fallback` to the current value of `oxf.fr.field-encryption.password`.
3. Set `oxf.fr.field-encryption.password` to the new password.
4. Go to the [Forms Admin page](../form-runner/feature/forms-admin-page.md#re-encryption) (`/fr/admin`), select the forms containing encrypted fields or attachments, and choose **Operations** → **Re-encrypt form definitions** (since [Orbeon Forms 2026.1](../release-notes/orbeon-forms-2026.1.md), re-encryption covers both encrypted fields and encrypted attachments).
5. Once re-encryption is complete, remove the `oxf.fr.field-encryption.password.read-fallback` property, as the data is now encrypted with the new password.
6. Open existing data that contains encrypted fields to verify that you can read the data with the new password.

```xml
<property
	as="xs:string"
	name="oxf.fr.field-encryption.password"
	value="NEW PASSWORD"/>
<property
	as="xs:string"
	name="oxf.fr.field-encryption.password.read-fallback"
	value="OLD PASSWORD"/>
```

### Migrating to FIPS mode

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md) When `oxf.crypto.fips-mode` is set to `true`, `oxf.fr.field-encryption.password` (as well as `oxf.fr.field-encryption.password.read-fallback`, if configured) must be at least **15 UTF-8 bytes**. If your existing field-encryption password is shorter than 15 UTF-8 bytes, rotate to a password of at least 15 UTF-8 bytes using the procedure above *before* enabling `oxf.crypto.fips-mode`.

For the complete configuration and step-by-step migration guide, see [FIPS 140-3 compliance](../configuration/advanced/fips.md#migrating-encrypted-data-from-a-non-fips-installation).

### Showing encrypted values in revision history

\[SINCE Orbeon Forms 2026.1, 2025.1.4\]

By default, [revision history](../form-runner/feature/revision-history.md) only indicates that the value of an encrypted field changed, without showing the decrypted old and new values. To include the values of encrypted fields in revision history (both in the Revision History pane and in the Revision History API), set the `oxf.fr.revision-history.show-encrypted-values.*.*` property to `true`:

```xml
<property
	as="xs:boolean"
	name="oxf.fr.revision-history.show-encrypted-values.*.*"
	value="true"/>
```

See [Values hidden in revision history](../form-runner/feature/revision-history.md#values-hidden-in-revision-history) for details.

### Upgrading from Orbeon Forms 2022.1 or older

Before [Orbeon Forms 2023.1](../release-notes/orbeon-forms-2023.1.md), the general `oxf.crypto.password` property was used instead of `oxf.fr.field-encryption.password`. If you are upgrading from an earlier version of Orbeon Forms to version 2023.1 or newer, make sure to set `oxf.fr.field-encryption.password` to the same value previously used for `oxf.crypto.password`. If you fail to do this, Orbeon Forms will report an error when you try to read or write encrypted data.

Once you have set `oxf.fr.field-encryption.password`, we recommend changing `oxf.crypto.password` to a different value. It is generally safe to change `oxf.crypto.password`, even regularly, as it is not used to encrypt data at rest.

## When encryption happens

When storing form data, encryption is done before it is sent to the implementation of the persistence API. When retrieving form data, decryption is done after it is received from the implementation of the persistence API. This means that implementations of the persistence API don't need to worry about encrypting or decrypting data when storing or reading form data. Also, it means that values of fields marked for encryption will be encrypted on the wire on the way to and from your database, further increasing the security of your solution.

<figure><img src="images/field-level-encryption-when.png" alt="" width="520"><figcaption><p>Data encryption is done before it reaches the implementation of the persistence API</p></figcaption></figure>

## Making changes to what needs to be encrypted

Say you edit an existing form definition in Form Builder and change the fields to be encrypted:

* If you publish the form as a new version, then changes apply to new data captured with the new version. (Existing data tied to earlier versions will continue to be encrypted per the earlier versions of those form definitions.)
* If you publish the form overwriting an existing version:
  * When retrieving form data from the persistence API, fields that were encrypted at the time the form data was stored will be decrypted (even if the list of fields to encrypt has changed in the current form definition).
  * When storing form data, fields marked for encryption in the form definition will be encrypted.

This means that, from the perspective of fields encryption, overwriting an existing form definition at publication time doesn't cause any problem. This is because encrypted fields are marked as such in the form data, so Orbeon Forms can decrypt them even if the list of fields to be encrypted has changed since the last time the form data was saved.

However, overwriting an existing form definition at publication time won't re-encrypt existing data. For this to happen, you need to [trigger a re-encryption](../form-runner/feature/forms-admin-page.md#re-encryption) from the Forms Admin page.

## Limitations

Currently, the search API isn't able to handle encrypted fields:

* You can't search values of encrypted fields, whether from a [Summary page](summary-page.md) or using the [search API](../form-runner/api/persistence/search.md).
* Neither the Summary page nor the search API is able to show or return the values of encrypted fields (it will instead show/return the encrypted values).
* Consequently, fields marked for encryption shouldn't be marked to be shown on the Summary page, or to be included in bulk edit.

We expect this limitation to be lifted in future versions of Orbeon Forms.

## See also

* Blog post: [Field-level encryption](https://blog.orbeon.com/2019/04/field-level-encryption.html)
* [Basic Settings](control-settings.md)
* [Re-encryption](../form-runner/feature/forms-admin-page.md#re-encryption)
* [Encryption in the form data format](../form-runner/data-format/form-data.md#encryption)
* [FIPS 140-3 compliance](../configuration/advanced/fips.md)
* [Encrypted configuration secrets and root key rotation](../configuration/advanced/secrets.md)
