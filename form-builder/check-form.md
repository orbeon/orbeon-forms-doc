# Check Form (Form Definition Validation)

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

## Overview

**Check Form** runs built-in structural and semantic validation against your form definition inside Form Builder so you can detect and fix subtle issues before publishing.

<figure><img src="images/fb-check-form.webp" alt="Form Builder Check Form dialog" width="671"></figure>

## What is checked

Form definition validation inspects:

* Duplicate or invalid control, grid, and section IDs
* Broken or mismatched `xf:bind` references and data bindings
* Missing or invalid LHHA (label, hint, help, alert) resource references
* Invalid alert bounds or missing static itemset resources
* Dangling or orphaned [XML Schema](xml-schema-support.md) types when a schema has been replaced or removed
* Disallowed [external HTTP service URLs](../configuration/properties/form-runner-allowed-external-urls.md) or [internal service paths](../configuration/properties/form-runner-allowed-internal-paths.md) in HTTP services and dynamic dropdowns, and disallowed [database services or datasources](database-services.md#configuration-and-security)

## When validation runs

Validation runs automatically in three places:

1. **On demand via Check Form**: Open the **Advanced** tab and click **Check Form** to inspect all findings in a dedicated dialog.
2. **In Edit Source**: When applying edits in the [Edit Source](edit-source.md) XML dialog, preventing malformed structural changes from being applied silently.
3. **At publish time**: Before publishing a form definition in the [Publish dialog](publishing.md). When overwriting an existing published version, Form Builder also compares the form and any used section templates against that version to report [data compatibility and Simple Data Migration impact](publishing.md#data-compatibility-when-overwriting-an-existing-version).

## See also

* [Publishing forms in Form Builder](publishing.md)
* [Editing form source XML in Form Builder](edit-source.md)
* [XML Schema support in Form Builder](xml-schema-support.md)
* [Controls Overview](controls-overview.md)
