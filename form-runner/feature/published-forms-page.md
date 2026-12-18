# Form Runner Published Forms page

## Introduction

The Form Runner Published Forms page allows you to access your deployed forms.

You access the Form Runner Published Forms page by adding `fr/forms` to the path on which you deployed Orbeon Forms. If you deployed Orbeon Forms on `http://www.example.com/orbeon/`, then you can access the Published Forms page at `http://www.example.com/orbeon/fr/forms`.

This page is also accessible directly from the [Landing page](landing-page.md).

![The Published Forms page](../images/published-forms-2026.webp)

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md) Application and Form Name filters support autocomplete, and table column widths stay steady across pagination.

## Availability and compatibility

[\[SINCE Orbeon Forms 2022.1\]](../../release-notes/orbeon-forms-2022.1.md)

Until [Orbeon Forms 2021.1](../../release-notes/orbeon-forms-2021.1.md), this page was combined with the [Forms Admin page](forms-admin-page.md) under the name [Home page](home-page.md) and accessible at the path `/fr/`. Starting with [Orbeon Forms 2022.1](../../release-notes/orbeon-forms-2022.1.md), the Home page is replaced with separate Published Forms and Forms Admin pages at paths `/fr/forms` and `/fr/admin`. The `/fr/` path now reaches the [Landing page](landing-page.md).

## Permissions

Depending on your [deployed-form permissions](../access-control/deployed-forms.md), only the published and available non-library forms that you have access to as a form user are shown. Administrative role properties (`oxf.fr.configuration.roles`, `oxf.fr.console.roles`, `oxf.fr.forms-admin.roles`, `oxf.fr.analytics.roles.*.*`) and `form-builder-permissions.xml` are ignored on `/fr/forms`; see [Access control for built-in and admin pages](../access-control/pages.md#published-forms-page).

## Published forms

The page shows a table with the following data:

* Each line shows only forms that are _published and available_.
* For each form, the app name, form name and title in the current language are shown.
* The form version is also shown. [\[SINCE Orbeon Forms 2020.1\]](../../release-notes/orbeon-forms-2020.1.md)
* You can navigate to the form's Summary, New or View page, depending on permissions, by clicking on a line.
* Forms are sorted by last modification time.
* Libraries are never shown in this view.

_NOTE: Only deployed forms are visible. Forms that have been created with Form Builder and which have been just saved but never deployed are not visible._

## Search and sorting

[\[SINCE Orbeon Forms 2024.1\]](../../release-notes/orbeon-forms-2024.1.md)

The Published Forms page allows you to search and sort forms by last modification date/time, application name, form name, version, and title.

To display search fields, click on the "Show Search Options" button.

To sort the forms, click on the column headers.

## Configuration properties

### Page size

The number of forms shown on a given page can be set with the following property:

```xml
<property
    as="xs:integer"
    name="oxf.fr.home.page-size"
    value="20"/>
```

### Link to the summary or new page

The table listing the forms links, for each form, either to the `summary` or the `new` page, based on which page the user has access to. If the user has access to both, then it links to the `summary` page, in essence giving the priority to the `summary` page. \[SINCE Orbeon Forms 2017.2] You can also change this priority by setting the value of the following property, of which the default is shown below.

```xml
<property
    as="xs:string"
    name="oxf.fr.home.table.link-to"
    value="summary new"/>
```

For instance, if you set it to `new summary`, the priority will be given to the `new` instead of the `summary` page. If you list only one page, say `new`, then entries in the table will only link to the `new` page, of course if the user has access to it. If you leave the value blank, the forms will only be listed, with no link.

### Search options opened on load

[\[SINCE Orbeon Forms 2024.1.3\]](../../release-notes/orbeon-forms-2024.1.3.md)

This property controls whether the search options area is opened by default when the Published Forms page loads. It allows you to provide a better user experience for forms where users frequently need to perform structured searches by having the search options immediately available.

* When set to `"true"`: The search options area is shown by default when the page loads
* When set to `"false"` (default): The search options area is collapsed by default when the page loads

```xml
<property 
    as="xs:boolean"  
    name="oxf.fr.home.search-options-opened-on-load.*.*"              
    value="true"/>
```

## Orbeon Forms 4.0 to 4.2

For each form definition the current user has access to, the following links are shown if allowed:

* Link to the Summary page: shown if the current user can perform either one of the read, update, or delete operations on the form.
* Link to the new page: shown if the current user can perform the create operation on the form.

![Published Forms page](../images/home.png)

## See also

* [Forms Admin page](forms-admin-page.md)
* [Landing page](landing-page.md)
* [Summary page](summary-page.md)
* [Access control for built-in and admin pages](../access-control/pages.md#published-forms-page)
* [Access control for deployed forms](../access-control/deployed-forms.md)
* [Form Builder permissions](../access-control/editing-forms.md#form-builder-permissions)
