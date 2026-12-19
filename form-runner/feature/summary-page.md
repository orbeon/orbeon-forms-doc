# Form Runner Summary page

## Introduction

The Form Runner Summary page shows, for a given published form, the list of accessible data in a table with paging. It allows:

* Listing and searching data
* Creating new data
* Editing or visualizing existing data
* Deleting data
* Duplicating data
* Navigating to the Home page and Import page
* Opening a PDF or TIFF version of the form

![Summary page for the Bookshelf form](../images/summary-2026.webp)

### 2026.1 enhancements

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

* **Dynamic Summary rendering & image thumbnails**: Powered by dynamic rendering (`xxf:dynamic`), richer controls—including attached image thumbnails (with uniform row heights) and dataset-, repeat-, XPath-, and open-selection controls—display and filter cleanly in Summary columns.
* **Configurable column order & locked widths**: Specify the exact display order of Summary page columns in [Form Settings → Summary Page](../../form-builder/form-settings/summary-page.md#form-field-column-order), with locked column widths that stay steady across pagination.
* **Role-based metadata columns**: Show or hide Summary metadata columns based on user roles.
* **Quick search shortcut**: Press `/` on the Summary page to focus the free-text search field immediately (see [Form Runner keyboard shortcuts](keyboard-shortcuts.md)).
* **Cleaner URLs**: Redundant `?form-version=` parameters are omitted from Summary/Detail URLs when unnecessary.

## Columns

* **Created:**
  * This is the data's creation date.
  * You can optionally remove this column via [configuration](../../configuration/properties/form-runner-summary-page.md) or the [Summary Page tab](../../form-builder/form-settings/summary-page.md) of the Form Settings dialog.
* **Modified:**
  * This is the data's last modification date.
  * You can optionally remove this column via [configuration](../../configuration/properties/form-runner-summary-page.md) or the [Summary Page tab](../../form-builder/form-settings/summary-page.md) of the Form Settings dialog.
* **Custom columns:**
  * You specify those when editing the form definition, using the [Control Settings dialog](../../form-builder/control-settings.md).

### Sorting

[\[SINCE Orbeon Forms 2024.1\]](../../release-notes/orbeon-forms-2024.1.md)

It is possible to sort the data by clicking on the column headers. The sort order is indicated by an arrow next to the column name. Clicking multiple times on the same header will toggle between ascending and descending order.

<figure><img src="../images/fr-summary-sorting.webp" alt="Sorting" width="720"></figure>

Limitations:

* Currently, all values except the "Created" and "Modified" columns are sorted as strings. This can lead to unexpected results, in particular for numbers and HTML values. Numbers will be sorted alphabetically (e.g. "1", "10", "11", "2", "37", "4", etc.) and HTML values will be sorted by their HTML representation (i.e. including HTML markup).
* Dropdown controls will be sorted by their value, not their label.

#### Enabling support

Implementations of the persistence API may support the sorting feature, but they are not required to. For this reason, if your implementation does support the sorting feature, you must set the following property to `true` for your provider:

```xml
<property 
    as="xs:boolean" 
    name="oxf.fr.persistence.[provider].sort"
    value="true"/>
```

## Search

By default, the Summary page shows a single search box which does a full-text search in the form data.

You can open the search options using the "Show Search Options" button. The search options area contains individual search fields which allow performing a structured search, or search by field.

### Search by created, modified, created by, modified by, and workflow stage

[\[SINCE Orbeon Forms 2024.1\]](../../release-notes/orbeon-forms-2024.1.md)

When the corresponding [`oxf.fr.summary.show-*` properties](../../configuration/properties/form-runner-summary-page.md) are enabled, the search options area contains individual search fields which allow performing a search by created, modified, created by, modified by, and workflow stage.

The created by, modified by, and workflow stage search fields contain distinct values from accessible data.

![Search by created, modified, etc.](../images/fr-summary-search-created-last-modified.webp)

### Dynamic dropdowns

[\[SINCE Orbeon Forms 2023.1\]](../../release-notes/orbeon-forms-2023.1.md)

For dynamic dropdowns, the original service used to populate the dropdown is not called again, but distinct values from accessible data are listed. This is also done in the bulk edit area if dynamic dropdowns are present.

![Search Options](../images/fr-summary-bookshelf-search.webp)

You specify which fields appear in the search options area when editing the form definition, using the [Control Settings dialog](../../form-builder/control-settings.md).

### Search options opened on load

[\[SINCE Orbeon Forms 2024.1.1\]](../../release-notes/orbeon-forms-2024.1.1.md)

This property controls whether the search options area is opened by default when the Summary page loads. It allows you to provide a better user experience for forms where users frequently need to perform structured searches by having the search options immediately available.

* When set to `"true"`: The search options area is shown by default when the page loads
* When set to `"false"` (default): The search options area is collapsed by default when the page loads

```xml
<property 
    as="xs:string"  
    name="oxf.fr.summary.search-options-opened-on-load.*.*"              
    value="true"/>
```

## Versioning

\[SINCE Orbeon Forms 2018.2]

When more than one [form version](versioning.md) is available, the user has the choice of the version to access. Different versions can behave like very different forms. Also see the [properties to configure the behavior of the Summary page with regards to versioning](../../configuration/properties/form-runner-summary-page.md#versioning).

![Summary page for version 1 of the form](../images/summary-version-1.png)

![Summary page for version 2 of the form](../images/summary-version-2.png)

## Bulk edit

[\[SINCE Orbeon Forms 2023.1\]](../../release-notes/orbeon-forms-2023.1.md)

Just like for search options, you can open the bulk edit area using the "Show Bulk Edit" button. The bulk edit area contains individual fields which allow performing a bulk edit of multiple forms at once.

![Bulk Edit](../images/fr-summary-bookshelf-bulk-edit.webp)

You specify which fields appear in the bulk edit area when editing the form definition, using the [Control Settings dialog](../../form-builder/control-settings.md).

## Summary page buttons and processes

See [Summary page buttons and processes](../advanced/buttons-and-processes/summary-page-buttons-and-processes.md).

## Navigating between search results

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

When you open a document from the Summary page, the active search criteria, sort order, form version, and drafts filter are passed to the Detail page so you can step directly to the previous or next matching document from the Detail page navigation bar. Clicking the **Summary** button from the Detail page passes the search criteria and position back, restoring your filters, sort order, and page on the Summary page. See [Search navigation](navbar.md#search-navigation) for details and configuration.

![Navigating between search results in the Form Runner navigation bar](../images/navbar-search-navigation.webp)

## See also

* [Published Forms page](published-forms-page.md)
* [Forms Admin page](forms-admin-page.md)
* [Summary page configuration properties](../../configuration/properties/form-runner-summary-page.md)
* [Summary Page tab of the Form Settings dialog](../../form-builder/form-settings/summary-page.md)
* [Summary page buttons and processes](../advanced/buttons-and-processes/summary-page-buttons-and-processes.md)
* [Versioning](versioning.md)
* [Form Builder Summary page](../../form-builder/summary-page.md)
* [Control Settings dialog](../../form-builder/control-settings.md)
* Blog post: [Summary page versioning support](https://blog.orbeon.com/2019/05/summary-page-versioning-support.html)
