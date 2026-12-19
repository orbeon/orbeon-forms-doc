# Form Runner Forms Admin page

## Introduction

The Forms Admin page allows you to perform admin tasks on published forms.

You access the Forms Admin page by adding `fr/admin` to the path on which you deployed Orbeon Forms. If you deployed Orbeon Forms on `https://www.example.com/orbeon/`, then you can access the Forms Admin page at `https://www.example.com/orbeon/fr/admin`.

The Forms Admin page is very similar to the [Published Forms](published-forms-page.md) page, but features additional administration functions and shows library forms.

This page is also accessible directly from the [Landing page](landing-page.md).

![The Forms Admin page](../images/forms-admin-2026.webp)

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md) Application and Form Name filters support autocomplete and are automatically filtered by user permissions (hiding single-value filters), and table column widths stay steady across pagination.

## Availability and compatibility

[\[SINCE Orbeon Forms 2022.1\]](../../release-notes/orbeon-forms-2022.1.md)

Until [Orbeon Forms 2021.1](../../release-notes/orbeon-forms-2021.1.md), this page was combined with the [Published Forms page](published-forms-page.md) under the name [Home page](home-page.md) and accessible at the path `/fr/`. Starting with [Orbeon Forms 2022.1](../../release-notes/orbeon-forms-2022.1.md), the Home page is replaced with separate Published Forms and Forms Admin pages at paths `/fr/forms` and `/fr/admin`. The `/fr/` path now reaches the [Landing page](landing-page.md).

## Permissions

By default, access to `/fr/admin` is denied (`403 Forbidden`). Access and application/form scope are controlled by `oxf.fr.forms-admin.roles` [\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md) and `form-builder-permissions.xml`:

* **When `oxf.fr.forms-admin.roles` is set**: only users holding a role listed in `oxf.fr.forms-admin.roles` can open `/fr/admin`. If `form-builder-permissions.xml` has no `<role>` elements, they can administer all published forms across all applications (including global **Reindex** and **Reload Properties**); if `form-builder-permissions.xml` defines `<role>` elements, visible forms on `/fr/admin` are filtered to the user's allowed `app` and `form` scope.
* **When `oxf.fr.forms-admin.roles` is blank (default)**: access to `/fr/admin` comes from `form-builder-permissions.xml`. With `<role ... app="*" form="*"/>`, the user can administer all forms and run global **Reindex** and **Reload Properties**; with a scoped `<role>`, such as:

```xml
<role name="orbeon-user" app="acme" form="*"/>
```

the user can perform form-level admin operations on `acme` forms only, while global **Reindex** and **Reload Properties** actions remain hidden and restricted to global (`*/*`) Forms Administrators.

For full details on securing `/fr/admin` alongside the Configuration, System Console, and Analytics pages, see [Access control for built-in and admin pages](../access-control/pages.md).

## Admin operations on published forms

In addition to information shown in the [Published Forms page](published-forms-page.md), the Forms Admin page shows the following information:

* whether the form is available or unavailable
* whether the form is a library form

Unavailable forms remain on the server, but any user access to an unavailable form behaves as if the form definition had never been published. Data associated with the form definition is not touched, but cannot be read or updated via the form definition when it is unavailable.

Administrators can select forms in two ways:

* by using the checkboxes next to the form
* by using the _Select_ menu to automatically select all forms matching a certain condition

<figure><img src="../images/fr-admin-select-menu.webp" alt="Select Menu" width="274"></figure>

The operations listed in the Operation menu are then available depending on the current selection:

<figure><img src="../images/fr-admin-operation-menu.webp" alt="Operation Menu" width="288"></figure>

## Controlling form definitions availability

* **Make available local forms:** make an unavailable form definition available again.
* **Make unavailable local forms:** make a published form definition unavailable.

![Unavailable](../images/fr-admin-unavailable.webp)

Initially, when publishing a form definition with Form Builder, the form definition is made available, unless you choose the option "Make published form available" to "No".

<figure><img src="../../form-builder/images/fb-publish-dialog.webp" alt="Publish dialog" width="571"></figure>

[\[SINCE Orbeon Forms 2020.1\]](../../release-notes/orbeon-forms-2020.1.md)

Making a form definition available or unavailable also takes into account the _version_ of the form definition(s) selected.

## Pulling a published form into Form Builder

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

* **Pull into Form Builder:** pull the selected locally published form version (including unavailable versions or forms without an existing Form Builder working copy) back into Form Builder for editing.

Select a single local form version, open the **Operation** menu, and click **Pull into Form Builder**. A dialog lets you review any section library warnings and choose whether to create a new copy in Form Builder or overwrite an existing working copy. This operation is available to users who are authorized in Form Builder for that application and form.

For full details—including pulling from Form Builder Summary, the New Form dialog, and the Form Builder editor—see [Pulling published forms back into Form Builder](../../form-builder/publishing.md#pulling-published-forms-back-into-form-builder).

## Deleting published form definitions

[\[SINCE Orbeon Forms 2021.1\]](../../release-notes/orbeon-forms-2021.1.md)

* **Delete local forms:** delete a locally-published form definition.
* **Delete remote forms:** delete a remotely-published form definition.

Unlike the "Make unavailable" operations, this operation removes the selected published form definitions. Once this is done, the form definitions are no longer visible in the Admin page and they can no longer be accessed.

This feature is useful in cases where a form definition was published by mistake, for testing, or if at a later time the form definition is deemed unnecessary.

Important notes:

1. This does not cause any data entered using this form definition to be removed. The data will remain in the database. However, that data is no longer accessible by a form definition. If a form definition with the same application name, form name, and form version is later published, then it will have access to that data again.
2. This action cannot be undone. However, the [auditing trail](../persistence/auditing.md) in the database might allow recovery of a deleted form definition at the database level.

## Upgrading form definitions

### Introduction

\[SINCE Orbeon Forms 4.6]

* **Upgrade local form definitions:** upgrade the selected local published form definitions, including using published section templates.
* **Upgrade remote form definitions:** upgrade the selected remote published form definitions, including using published section templates.

This operation, for each selected form definition:

1. Reads the latest version (or the selected version [\[SINCE Orbeon Forms 2020.1\]](../../release-notes/orbeon-forms-2020.1.md)) of the published form definition, whether it is marked available or unavailable.
2. Loads published section templates used by the form definition if needed:
   * With 2020.1 and earlier: loads the _latest_ versions of the published section templates that are associated with that form definition.
   * With 2021.1 and newer: loads the _specific versions_ of the published section templates that are associated with that form definition.
3. Upgrades the form definition markup to the latest format, as if loading it in Form Builder and saving it again.
4. Includes the latest section templates loaded above into the form definition.
5. Publishes back the form definition, either as a new version or as the same version:
   * From Orbeon Forms 4.6 (included) to 2016.1 (excluded): a _new_ form definition version is created when the form definition is upgraded.
   * From Orbeon Forms 2016.1 (included): the upgraded form definition _overrides_ the previously-published form definition (which means that it has the same application name, form name, and form definition version).

In general, it is not required to run this function even after upgrading to a new version of Orbeon Forms, since form definitions are backward compatible.

### Upgrading section templates

Here is how you can use this operation to update your form definitions' section template to the latest published section templates:

1. Publish your section templates from Form Builder (see [Section templates](../../form-builder/section-templates.md)).
2. In the Forms Admin page, select which forms you want to update.
3. Run the "Upgrade local form definitions" action.

We advise that you only republish form definitions which use section templates if you know that the format of the data covered by the section templates remains compatible, or that [Simple Data Migration](simple-data-migration.md) is enabled and expected to cover changes such as adding fields.

## Remote server operations

\[SINCE Orbeon Forms 4.4]

This is an Orbeon Forms PE feature.

### Introduction

This feature allows you to configure access to a remote server and to make available, make unavailable, and transfer (push/pull) forms between the local and remote server.

### Configuration

To configure remote server access, use the `oxf.fr.home.remote-servers` property; see the [Remote servers configuration](../../configuration/properties/form-runner.md#remote-servers) documentation.

<figure><img src="../images/fr-admin-remote-server-credentials.webp" alt="Multiple Remote Servers" width="647"></figure>

### Remote operations

When the remote server is configured as above, the first time you go to the Forms Admin page you are prompted for credentials:

<figure><img src="../images/fr-admin-remote-server-credentials.webp" alt="Credentials" width="647"></figure>

Once the credentials are correct, the Forms Admin page retrieves the remote server's list of deployed forms and metadata, which appears in a new _Remote_ column group. You then have access to new operations:

* **Make available remote form:** make an unavailable form available again on the remote server.
* **Make unavailable remote form:** make a previously published form unavailable on the remote server.
* **Push to remote:** copy a form definition and its attachments from the local to the remote server.
* **Pull from remote:** copy a form definition and its attachments from the remote to the local server.
* **Upgrade remote form definitions:** upgrade the remote form definition (see [Upgrading form definitions](forms-admin-page.md#upgrading-form-definitions)).

<figure><img src="../images/fr-admin-home-push.webp" alt="Push to Remote" width="685"></figure>

You are always prompted to confirm the operation to perform:

<figure><img src="../images/fr-admin-home-confirmation.webp" alt="Confirmation" width="647"></figure>

In addition, if the latest modification time of the form definitions differs, a _Newer_ label appears:

![Newer](../images/home-newer.png)

## Re-encryption

\[SINCE Orbeon Forms PE 2018.1]

Also see [Field-level encryption](../../form-builder/field-level-encryption.md).

### Limitations to re-encryption

Currently, re-encryption is only supported in the built-in implementation of the persistence API for relational databases. Custom implementations can't yet support re-encryption.

### Creating a database backup before re-encryption

Unlike typical update and delete operations that are performed at the database level by adding a new row, thus keeping the old data, re-encryption is done _in-place_. All data is being re-encrypted, including historical data that is part of the "journal". This means that you could lose data if something were to go wrong during re-encryption. As such, we strongly recommend you create a backup of your data before re-encryption.

### Starting re-encryption

To re-encrypt all the data for certain forms, from the Forms Admin page:

1. Mark the checkboxes corresponding to the relevant forms.
2. Click on the "Operations" button, and in the menu click on "Re-encrypt form definitions". If that entry is grayed out, make sure that you haven't selected a form for which data is stored with a persistence layer that doesn't support re-encryption.
3. After you confirm you desire to go ahead with the re-encryption, you will see, in the "Status" column:
   * "Re-encryption started," right after you triggered the re-encryption.
   * "Re-encrypting 392/2401," while the re-encryption is in progress, here assuming it has already re-encrypted 391 documents out of 2401 it needs to re-encrypt.
   * "Re-encryption finished," when the re-encryption is done for that form.

### Configuration

[\[SINCE Orbeon Forms 2025.1\]](../../release-notes/orbeon-forms-2025.1.md) You can configure the batch size used during re-encryption by setting the oxf.fr.persistence.\*.max-batch-size property. This property determines how many records are processed before committing changes to the database. The default value is 1000. Using an appropriate batch size helps balance memory usage and database performance during the re-encryption process. For example, to set a batch size of 500 for the MySQL provider:

```xml
<property 
    as="xs:integer" 
    name="oxf.fr.persistence.mysql.max-batch-size" 
    value="500"/>
```

## Reloading resources

[\[SINCE Orbeon Forms 2019.2\]](../../release-notes/orbeon-forms-2019.2.md)

Because Orbeon Forms caches form resources, if you override resources with the [`oxf.fr.resource` properties](../../configuration/properties/form-runner.md#overriding-resources), those resources are not updated until the server restarts.

Using the "Reload resources" action will invalidate the cached resources of all the selected forms immediately. The next time the form is loaded, it will use up-to-date resources including those overridden in properties.

## Reindexing

\[SINCE Orbeon Forms 2016.2]

### Upgrading to 2016.2

Orbeon Forms 2016.2 adds two index tables: `orbeon_i_current` and `orbeon_i_control_text`, so when upgrading to 2016.2, for Form Runner to work properly, you'll need to initially populate those tables in an operation referred to as _reindexing_. After you've upgraded and done the initial reindexing, you shouldn't need to reindex the database manually, as Form Runner will incrementally update the index when needed.

Depending on how much data you have, the reindexing operation can take a while, and during reindexing some features of Orbeon Forms 2016.2, like Form Runner Summary pages and the [search API](../api/persistence/search.md), won't work as expected. Because of this, upgrading requires some additional steps if you're using those features. If end users don't access Form Runner Summary pages on your production system, and you don't have custom code calling the search API (which is rare), then go to point 1 below; otherwise, go with point 2 below.

1. If you're not relying on those features in production, you can upgrade Orbeon Forms as you normally would when you need to make changes to the database: take the previous version of Orbeon Forms offline, run the [relevant DDL to upgrade your database schema](../persistence/relational-db.md), and take the new version of Orbeon Forms online. This requires Orbeon Forms to be offline, but this, typically, only for a matter of a few minutes.
2. If you're relying on those features in production, since reindexing can take a while and you can't run Orbeon Forms 2016.2 while reindexing, we suggest you start by cloning your database, run the [relevant DDL to upgrade your database schema](../persistence/relational-db.md) on that cloned database, run 2016.2 on another server, and have it reindex the cloned database. This will give you an idea of how long reindexing takes, and how long of an offline window you need. With this information in mind, schedule an offline window of the appropriate length, and at that time, do the upgrade procedure again, but this time on the production database.

### UI

When signed in with global (`*/*`) Forms Admin permissions (`oxf.fr.forms-admin.roles` with unrestricted scope, or `app="*" form="*"` in `form-builder-permissions.xml`), the Forms Admin page shows a **Reindex** button:

<figure><img src="../images/fr-admin-reindex-button.webp" alt="Reindex button" width="497"></figure>

After you click it, and confirm you want to go ahead, if this is indeed what you want to do (see above paragraph for more information about what happens during reindexing), the Forms Admin page shows the reindexing status:

![Reindex status](../images/home-reindex-status.png)

If, for some reason, you want to stop reindexing, you can do so by clicking on the _Stop reindexing_ button. When doing so, the index is left in an incoherent state, and you should restart indexing at a later time. While reindexing stops, you'll see the following message:

![Reindex stopping](../images/home-reindex-stopping.png)

Finally, once reindexing is done, you'll see:

![Reindex done](../images/fr-admin-reindex-done.webp)

### Logging

While reindexing happens, the indexer writes to the log:

* When indexing starts and ends.
* Which providers it will reindex.
* For each provider how many documents it will reindex.
* A "progress message" for each document being reindexed.

The last message is logged at the `debug` level, to avoid your log growing unnecessarily in case you have lots of documents, while all the other messages are logged at the `info` level. For instance, you'll see something along those lines in your `orbeon.log`:

```
INFO  - Reindex status - Starting, will index [oracle_dev, oracle_staging]
INFO  - Reindex status - Indexing oracle_dev 1/2
INFO  - Reindex status - Indexing oracle_dev 1/2, 8475 documents
DEBUG - Reindex status - Indexing oracle_dev 1/2, document 1/8475
DEBUG - Reindex status - Indexing oracle_dev 1/2, document 2/8475
…
INFO  - Reindex status - Stopped
```

If you'd like to enable logging at the `debug` level, add the following to your `log4j.xml`:

```xml
<category name="org.orbeon.relational">
    <priority value="debug"/>
</category>
```

## Form definitions and form data Zip Export

See [Form definitions and form data Zip Export](exporting-form-definitions-and-form-data.md).

## Purging historical data

See [Purging historical data](purging-historical-data.md).

## Search and sorting

[\[SINCE Orbeon Forms 2024.1\]](../../release-notes/orbeon-forms-2024.1.md)

The Forms Admin page allows you to search and sort forms by status, last modification date/time, application name, form name, version, and title.

To display search fields, click on the "Show Search Options" button.

To sort the forms, click on the column headers.

## Configuration properties

The same configuration properties as for the [Published Forms page](published-forms-page.md#configuration-properties) apply.

## Orbeon Forms 4.0 to 4.2

For each form definition the current user has access to, the following links are shown if allowed:

* Link to the Summary page: shown if the current user can perform either one of the read, update, or delete operations on the form.
* Link to the new page: shown if the current user can perform the create operation on the form.

![Home page](../images/home.png)

## See also

* [Published Forms page](published-forms-page.md)
* [Landing page](landing-page.md)
* [Summary page](summary-page.md)
* [Access control for built-in and admin pages](../access-control/pages.md)
* [Access control for deployed forms](../access-control/deployed-forms.md)
* [Form Builder permissions](../access-control/editing-forms.md#form-builder-permissions)
