# Allowed processes callable from forms

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Rationale

Form authors can call named processes from a form definition in several ways:

* In the **Actions Editor**, using a **Call Process** step (`<fr:process-call>`).
* In formulas and expressions, using [`fr:run-process-by-name()`](../../xforms/xpath/extension-form-runner.md#frrun-process-by-name).
* In the **Process Editor**, by calling a sub-process from a process defined in the form itself.

In multi-tenant environments or setups where administrators define privileged server-side processes in configuration properties, allowing form definitions to invoke any property-defined process by name can pose a security risk and clutters the Form Builder UI with internal processes.

Starting with [Orbeon Forms 2026.1](../../release-notes/orbeon-forms-2026.1.md), Form Runner enforces an allow-list of property-defined processes callable from form definitions, both in Form Builder at design time and in Form Runner at runtime.

## Where restrictions apply

Form Runner enforces the allowed processes policy whenever a process is called from a user form definition:

* **`<fr:process-call>`** steps in form actions.
* **`fr:run-process-by-name($scope, $name)`** when evaluated in a restricted XPath context.
* **Sub-processes** called from a process defined in the form itself (`fr-form-metadata/processes/process`) or from a non-boot property-defined process.

Processes defined in the form itself (`fr-form-metadata/processes/process`) are always callable by that form without needing to be listed in the property.

Only processes in the `oxf.fr.detail.process` scope can be called from a restricted form context; calls targeting other scopes (such as `oxf.fr.home.process` or `oxf.fr.service`) are blocked.

Form Runner button bars and internal pages (such as Form Builder, the Configuration page, the Summary page, and the Landing page) are **not** affected by this restriction.

## Default baseline configuration

Form Runner defines a boot-only baseline property (`oxf.fr.detail.process.allowed-processes.private`, configurable only in `properties-local.xml`) that allows standard built-in Form Runner processes out of the box:

* **Validation and upload checks:** `require-uploads`, `require-valid`, `validate-all`, `validate`, `review-messages`
* **Form UI and navigation:** `collapse-all`, `expand-all`, `clear`, `reset-form-data`, `new-to-edit`, `wizard-prev`, `wizard-next`, `wizard-toc`, `close`, `summary`, `home`, `form-runner-home`, `orbeon-home`, `new`, `review`, `edit`
* **Saving and exports:** `save-progress`, `save-final`, `save-overwrite`, `save`, `pdf`, `tiff`, `excel-export`, `xml-export`, `reupload`

Custom administrator-defined processes, outbound delivery processes (`send`, `email`, `workflow-send`), and internal lifecycle processes (such as `autosave`, `save-import`, `relinquish-lease`, `lease-view`, `before-publish`, `validation-dialog-review`, `validation-dialog-continue`, `action-service-error`, and `action-action-error`) are **not** included in the baseline and cannot be called from form definitions unless explicitly allowed.

## Customizing allowed processes

You can customize the allowed processes list using the `oxf.fr.detail.process.allowed-processes.*.*` property either in `properties-local.xml` or in the [Configuration page](../configuration-ui.md) (under **Authentication & Security → Processes**).

Rules are space- or comma-separated tokens applied **on top of** the baseline configuration in order (last matching rule wins):

* `name` or `+name`: allows the property-defined process `name`.
* `-name`: denies the process `name` (useful for removing a process from the default baseline).
* `*`: allows any property-defined process in `oxf.fr.detail.process`.
* `-*`: clears all previously allowed processes (including the baseline), so only processes listed after `-*` are allowed.

### Property name format

Like other Form Runner properties, `oxf.fr.detail.process.allowed-processes` supports application, form, and [property profile](property-profiles.md) scoping:

* Globally: `oxf.fr.detail.process.allowed-processes.*.*`
* Per application: `oxf.fr.detail.process.allowed-processes.<app>.*`
* Per form: `oxf.fr.detail.process.allowed-processes.<app>.<form>`

### Allowing custom processes for a form or application

To allow forms in the `acme` application to call custom property-defined processes `approve` and `notify-erp` in addition to the default baseline:

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.process.allowed-processes.acme.*"
    value="approve notify-erp"/>
```

### Restricting a form to only specific processes

To clear the default baseline and allow only `validate-all` and `approve` for `acme/order`:

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.process.allowed-processes.acme.order"
    value="-* validate-all approve"/>
```

### Denying specific baseline processes

To remove `save-overwrite` and `reset-form-data` from the baseline globally:

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.process.allowed-processes.*.*"
    value="-save-overwrite -reset-form-data"/>
```

### Allowing all property-defined processes

To allow a legacy form to call any process defined under `oxf.fr.detail.process.*`:

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.process.allowed-processes.acme.legacy-form"
    value="*"/>
```

## Form Builder integration

When authoring forms in Form Builder, the allowed processes policy is reflected throughout the UI:

* **Actions Editor:** The **Call Process** dropdown lists processes defined in the form itself along with the property-defined processes allowed for the form's app, form name, and property profile (falling back to `*.*` when app/form is not yet set). Both the Visual and Code tabs flag disallowed process calls as invalid.
* **Process Editor:** The **Call Process** sub-process dropdown and both Visual and Code tabs validate sub-process calls against the same policy.
* **Check Form & publish validation:** [Check Form](../../form-builder/check-form.md) reports an error whenever an action's `<fr:process-call>` or a form-defined process references a disallowed process.

## See also

* [Allowed XPath functions in formulas and expressions](form-runner-allowed-functions.md)
* [Form Builder Process Editor](../../form-builder/process-editor.md)
* [Action Syntax](../../form-builder/actions-syntax.md#calling-a-process)
* [Security](../advanced/security.md#allowed-processes-in-user-forms)
