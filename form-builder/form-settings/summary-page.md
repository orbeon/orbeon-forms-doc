# Summary page form settings

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

<figure><img src="../images/fb-form-settings-summary-page.webp" alt="Summary Page tab of the Form Settings dialog"><figcaption><p>Summary Page tab of the Form Settings dialog</p></figcaption></figure>

## Introduction

The Summary Page tab of the Form Settings dialog allows you to configure:

1. The visibility and optional role restrictions of **Metadata Columns** on the [Summary page](../../form-runner/feature/summary-page.md) (as a per-form alternative to global [properties](../../configuration/properties/form-runner-summary-page.md)).
2. The display order of **Form Fields** marked to show on the Summary page.

## Metadata columns

The following form metadata columns can be configured:

| Metadata column  | Related property                                                                                                                                |
|------------------|-------------------------------------------------------------------------------------------------------------------------------------------------|
| Created          | [`oxf.fr.summary.show-created`](../../configuration/properties/form-runner-summary-page.md#created-and-last-modified-columns)                   |
| Last Modified    | [`oxf.fr.summary.show-last-modified`](../../configuration/properties/form-runner-summary-page.md#created-and-last-modified-columns)             |
| Created By       | [`oxf.fr.summary.show-created-by`](../../configuration/properties/form-runner-summary-page.md#show-created-by-and-last-modified-by-users)       |
| Last Modified By | [`oxf.fr.summary.show-last-modified-by`](../../configuration/properties/form-runner-summary-page.md#show-created-by-and-last-modified-by-users) |
| Workflow Stage   | [`oxf.fr.summary.show-workflow-stage`](../../configuration/properties/form-runner-summary-page.md#show-the-workflow-stage)                      |

## Display options

For each metadata column, you can choose one of the following options:

- **Use property** (default): the column's visibility is determined by the corresponding global property.
- **Show**: the column is always shown on the Summary page (subject to an optional role restriction, see below).
- **Hide**: the column is never shown on the Summary page.

## Role restriction

When "Show" is selected for a metadata column, a "Restrict to role" checkbox appears. When checked, an input field allows you to enter a role name. You can add multiple roles by using the "+" button.

When two or more roles are specified, a dropdown allows you to choose between:

- **All**: all specified roles must be present for the column to be shown.
- **Any**: at least one of the specified roles must be present for the column to be shown.

This is the same mechanism as the [role restriction in the Control Settings dialog](../control-settings.md#basic-options).

## Interaction with properties

The form-level metadata column settings in this tab take precedence over the corresponding global properties. If a metadata column is set to "Use property" (the default), the global property is used as a fallback.

## Form field column order

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

The **Form Fields** section lists every control in the form marked to show on the Summary page (including controls inside section templates). By default, Summary columns appear in the same order as controls appear in the form definition.

To customize the column order:

- **Drag and drop** any field using its grip handle to move it to a new position.
- Use the keyboard-accessible **Move up** and **Move down** buttons on each row.
- Click **Reset to form order** to restore the default form definition order.

You can also jump directly to this tab from the [Control Settings dialog](../control-settings.md#basic-options): when **Show on Summary page** is enabled on a control, Form Builder displays its current position (`Position X of Y`) alongside a **Change order…** link.

The configured order applies consistently across:

- Summary page table columns
- Summary page search filters
- [Excel and CSV exports](../../form-runner/feature/excel-xml-export.md)

### Storage format

When the column order differs from the default form order, Form Builder stores a `<summary-control-columns>` element inside `<metadata>`:

```xml
<metadata>
    ...
    <summary-control-columns>
        <column control="last-name"/>
        <column control="first-name"/>
        <column control="city" section-name="address"/>
    </summary-control-columns>
</metadata>
```

- `@control`: the control name.
- `@section-name`: included only for controls inside a section template (identifying the enclosing host section).

If you rename a control or host section in Form Builder, `<summary-control-columns>` is updated automatically. Any enabled Summary column not listed in `<summary-control-columns>` is appended after the listed columns in its original form order, and resetting to form order removes the `<summary-control-columns>` element.

## See also

- [Summary page](../../form-runner/feature/summary-page.md)
- [Summary page configuration properties](../../configuration/properties/form-runner-summary-page.md)
- [Role restriction in Control Settings](../control-settings.md#basic-options)
- [Workflow stage](../../form-runner/feature/workflow-stage.md)
