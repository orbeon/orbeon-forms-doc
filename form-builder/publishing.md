# Publishing forms in Form Builder

## Introduction

The notion of _publishing_ is central to Form Builder/Form Runner.

* As a form author, you first work on a form definition in a special space where the form can be modified, saved, and tested.
* Once the form definition is ready, you _publish it_ to Form Runner.
* After that moment:
  * the form becomes available to form users for data entry
  * Form Builder is no longer part of the equation

## First publish

When you start publishing a form with the Publish button at the bottom of Form Builder, a dialog opens to confirm the application name and form name:

<figure><img src="images/fb-publish-dialog.webp" alt="Publish Form dialog" width="571"></figure>

If you decide to go ahead with publishing, simply use the Publish button.

\[SINCE Orbeon Forms 2017.2]

You can decide whether the published form is _available_ to end users with the "Make published form available" option. You can later change the availability of the published form either in Form Builder by re-publishing it, or from the [Forms Admin page](../form-runner/feature/forms-admin-page.md#controlling-form-definitions-availability). By default, the form is made available.

## Versioning

### Publish status tracking and validation

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

* **Canonical content hash & publish status**: Form Builder compares canonical content hashes and section library provenance between your working definition and published versions to distinguish **Identical**, **Modified**, **Diverged**, and **Updated section library** states—both in the Publish dialog and as clickable published version pills on the [Form Builder Summary page](summary-page.md).
* **Pre-publish validation**: Built-in structural and semantic validation ([Check Form](check-form.md)) runs before publishing so invalid IDs, binds, LHHA references, or static itemset errors are caught early.
* **Data compatibility checks when overwriting a version**: When you select an existing published version to overwrite (or republish when versioning is disabled), Form Builder compares the data structure and data types of your form—including any used [section templates](section-templates.md)—against that published version and takes into account your form's [Simple data migration](../form-runner/feature/simple-data-migration.md) setting.

### New version or overwrite

When versioning is enabled, you have a choice, when publishing, of whether to _create a new form version_ or to _overwrite an existing one_.

<figure><img src="images/fb-publish-version-next.webp" alt="Creating a new version" width="571"></figure>

When creating a new form version, publishing the form definition creates a new version of the form definition in the database. Data which already exists in the database will still be viewed and edited with the previous versions of this form definition which are associated with that data. The new form definition version will be used to create, edit and view new data.

<figure><img src="images/fb-publish-version-overwrite.webp" alt="Overwriting an existing version" width="571"></figure>

When overwriting an existing form definition, if the changes you have made to the form definition are small and non-structural, such as changing control labels only, the form definition will be compatible with existing form data. But if you have made structural changes, such as adding, removing, renaming, or moving controls, the form definition might be incompatible with existing data. We recommend being careful when overwriting an existing form definition version.

See also [versioning](../form-runner/feature/versioning.md) for details about the implications of these options.

\[SINCE Orbeon Forms 2016.1]

You can overwrite not only the latest published version, but any previous version.

### Data compatibility when overwriting an existing version

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

When you choose to overwrite an existing published version, the Publish dialog automatically analyzes how your changes affect existing data stored under that version (including changes inside used [section templates](section-templates.md)) and displays one of the following non-blocking notices:

* **Directly compatible** (green): Only non-structural changes were made (such as updating labels, hints, formulas, permissions, layout, or [non-persisted controls](control-settings.md)), or control data types were safely widened (for example, from integer to decimal or to plain text). Existing data can be opened and saved without migration.
* **Compatible via Simple Data Migration** (green, with an informational summary of added or moved fields): Controls or containers were added, or moved across grids or sections at the same repetition level, and [Simple data migration](../form-runner/feature/simple-data-migration.md) is enabled for the form. Existing records are migrated automatically on load without data loss.
* **Removed or renamed controls** (warning): One or more controls or sections were removed or renamed. When Simple Data Migration is enabled, existing records still load, **but stored values for removed or renamed controls are dropped when those records are saved** (Simple Data Migration does not track control renames). Publish a new version instead if you need to preserve those values on existing records.
* **Simple Data Migration disabled or unavailable** (warning / error): Controls were added, moved, or removed, and Simple Data Migration is either disabled for this form (for example, in Form Settings or via `oxf.fr.detail.data-migration`) or unavailable in Orbeon Forms CE. Enable Simple Data Migration in Form Settings (in Orbeon Forms PE) or publish a new version if existing data is present in the database.
* **Incompatible structural or data type changes** (error notice): Changes were detected that cannot be migrated automatically even with Simple Data Migration enabled—such as toggling repetition on a section or grid, moving a control or container into or out of a repeated grid or section, changing between a single file attachment and multiple file attachments (or between an attachment, a text control, and a container under the same name), or changing a control to an incompatible data type.

These notices do not block publishing, so you can still overwrite a version during initial development or staging when no production data needs to be preserved.

### Versioning comments

\[SINCE Orbeon Forms 2016.2]

You can add or update a textual comment associated with the given published version. Adding a comment is not required, but setting a comment can help the form author understand what changes a given form version includes.

When creating a new version, the field is initially empty:

<figure><img src="images/fb-publish-dialog.webp" alt="Empty comment" width="571"></figure>

You can set an explanatory comment when publishing a new version, or update an existing version's comment when overwriting it:

<figure><img src="images/fb-publish-comment.webp" alt="Versioning comment when publishing" width="571"></figure>

When overwriting an existing form version, its previous comment is pre-filled so you can review or update it before publishing. When creating a new version, a separate comment is stored for that version.

## Pulling published forms back into Form Builder

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

You can pull any locally published form definition (including specific older versions and unavailable versions) back into Form Builder for editing. This is useful when:

* A published form no longer has a working copy in Form Builder (for example, after transferring forms from another server via [remote push/pull](../form-runner/feature/forms-admin-page.md#remote-server-operations) or cleaning up older Form Builder drafts).
* You want to revert a Form Builder working copy to a previously published version.
* You want to inspect or branch off an earlier published version of a form.

### Entry points

You can start a pull from four places depending on where you are working:

1. **Forms Admin page (`/fr/admin`)** — Select a single local published form version and choose **Operation → Pull into Form Builder**. This works even for unavailable versions or forms that have no working copy in Form Builder.

   <figure><img src="../form-runner/images/fr-admin-operation-menu.webp" alt="Operation menu on the Forms Admin page showing Pull into Form Builder" width="288"></figure>

2. **Form Builder Summary page (`/fr/orbeon/builder/summary`)** — Select a single published form in the list and click **Pull Published…** in the bottom toolbar. The button is enabled only when one published form is selected, and opens the dialog pre-selected to that form so you can pick a published version to overwrite the selected working copy or create a new copy.

   <figure><img src="images/fb-pull-summary-dialog.webp" alt="Pull Published Form dialog opened from Form Builder Summary" width="591"></figure>

3. **Form Builder New Form dialog (`/fr/orbeon/builder/new`)** — Switch from **Templates** to **Published Forms** to filter published forms, choose a version, and click **Pull & Edit**. When no conflicting working copy exists and no section library warnings apply, Form Builder pulls and opens the form directly; otherwise, the Pull Published Form dialog opens so you can review the warnings or choose whether to create a copy or overwrite.

   ![New Form dialog switched to Published Forms](images/fb-pull-new-form-published.webp)

4. **Form Builder editor (`Toolbox → Advanced → Form`)** — Click **Pull Published Version…** while editing a form to pull a published version of the current form directly into the editor.

   <figure><img src="images/fb-toolbox-advanced.webp" alt="Advanced tab in Form Builder toolbox showing Pull Published Version" width="229"></figure>

   <figure><img src="images/fb-pull-detail-dialog.webp" alt="Pull Published Form dialog opened from Form Builder with unsaved changes warning" width="591"></figure>

### Choosing a destination

Before pulling, Form Builder checks whether one or more working copies of the same application and form already exist in Form Builder:

* **Identical copy notice**: If an existing Form Builder copy already matches the selected published version, an informational banner lets you jump straight to it via **Open existing form**.
* **Create a new copy vs. Overwrite**: You can either **Create a new copy in Form Builder** (default from Forms Admin and the New Form dialog) or **Overwrite** an existing working copy (default when pulling from the Form Builder editor or from Form Builder Summary).
* **Unsaved changes**: When overwriting the form currently open in Form Builder, the dialog warns that unsaved and unpublished changes will be discarded, replaces the saved working copy (cleaning up any stale autosave draft), and reloads the form cleanly in Form Builder.

### Section templates and libraries

If the published form uses [section templates](section-templates.md), Form Builder checks the required section libraries before pulling and warns you if:

* A required section library is not published on this server.
* The specific library version referenced by the form is not published (listing any versions that are available).
* A section template used by the form is no longer present in that library version.
* One or more section templates used by the form have changed in that library version since the form was published (in which case Form Builder will load the updated template definition).

These notices are informational or advisory: you can cancel to inspect or republish the library first, or proceed with pulling the form.

### What is restored and permissions

* **Complete form definition and attachments**: Pulling restores the form's authoring markup, metadata, and all associated attachments (such as PDF templates, form thumbnails, custom CSS, and static images/media) into Form Builder storage, and removes publish-only artifacts (such as embedded runtime section-template bindings) so the pulled form matches the published version without showing a false **Modified** status on Form Builder Summary.
* **Permissions**: Pulling respects [`form-builder-permissions.xml`](../form-runner/access-control/editing-forms.md). Users can only list and pull published forms for applications and forms they are authorized to edit in Form Builder, and can only overwrite existing Form Builder documents they have permission to update (and that are not locked by another user).

## See also

* [Application name and form name](../form-runner/overview/terminology.md#application-name-and-form-name)
* [Versioning](../form-runner/feature/versioning.md)
* Blog posts:
  * [Form versioning](https://blog.orbeon.com/2014/02/form-versioning.html)
  * [Choosing the best versioning option when publishing a form](https://blog.orbeon.com/2015/01/choosing-best-versioning-option-when.html)
  * [Versioning comments](https://blog.orbeon.com/2016/09/versioning-comments.html)
