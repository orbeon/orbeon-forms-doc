# Form Builder Summary page

## Purpose

The Form Builder Summary page is your starting point when you work with Form Builder. It allows:

* Listing and searching form definitions
* Creating new form definitions
* Editing existing form definitions
* Pulling published forms back into Form Builder
* Reviewing form definitions in read-only mode
* Deleting form definitions

_NOTE: Form definitions are usually stored in a database on the server. You do not usually keep them on your own computer._

## Accessing the Summary page

You access the Summary page from your web browser through a URL (or web address) of the form:

```
http://[SERVER NAME]/orbeon/fr/orbeon/builder/summary
```

_NOTE: The exact URL might be provided by your IT organization._

Once you reach the Summary page, you will either see an empty list, or a list containing existing form definitions, as shown in this screenshot.

![Form Builder Summary page](images/fb-summary-2026.webp)

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

* **Published version pills & status tracking**: Rows display clickable published version pills and indicate whether the working Form Builder definition is **Identical**, **Modified**, **Diverged**, or has an **Updated section library** compared to the published version.
* **Language-specific titles and descriptions**: Multilingual forms display titles and descriptions matching the current language (see the [Search API `<lang>` support](../form-runner/api/persistence/search.md#language) and [2026.1 reindex note](../release-notes/orbeon-forms-2026.1.md#relational-database-upgrade)).

For each form definition, the list shows:

* Creation date
* Last modification date
* Application name
* Form name
* Form title
* Form description if any

If the list doesn't fit entirely on one page, you can navigate to further pages of results using the navigation arrows at the bottom of the results list.

If the list is too wide, a horizontal scrollbar appears at the bottom of the list and allows you to navigate horizontally.

By default, the Summary page lists all the form definitions which you have access to.

_NOTE: Depending on your permissions, the Application Name field and/or Form Name field might be input fields or dropdown menus that restrict your choices._

### Searching and navigating form definitions

The top of the Summary page features search fields. There are two types of searches:

* **Free text search.** This searches any text within the form definition.
* **Structured search.** This searches on Application Name, Form Name, Form Title, or Form Description.

To search: enter a search term and press the "Search" button or the "enter" key.

Tip: to clear the search and list all the form definitions again, clear all search fields and press the "Search" button or the "enter" key.

![Form Builder Summary search](images/fb-summary-page.webp)

## Creating a new form definition

To create a new form definition, press the "New" button at the bottom of the page. This opens the Form Builder editor in a separate browser window or tab.

## Pulling a published form

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

Select a single published form in the list and click the **Pull Published…** button in the bottom toolbar to pull one of its locally published versions back into Form Builder (either overwriting the selected working copy or creating a new copy). The button is enabled only when a single published form is selected.

To pull a published form that does not yet have a working copy in Form Builder, click **New** and switch to **Published Forms**, or use the [Forms Admin page](../form-runner/feature/forms-admin-page.md#pulling-a-published-form-into-form-builder).

See [Pulling published forms back into Form Builder](publishing.md#pulling-published-forms-back-into-form-builder) for details.

## Reviewing a form definition

[\[SINCE Orbeon Forms 2025.1\]](../release-notes/orbeon-forms-2025.1.md) Select the form definition you want to inspect, then press the "Review" button. Form Builder opens the form in _view mode_, which shows the complete designer interface while disabling actions that would modify the form, such as dragging controls, saving, or publishing. This is useful when you want to share the layout of a form for feedback without risking accidental edits.

## Deleting a form definition

Using the checkboxes that appear on each row, select the form definitions you wish to delete, then press the "Delete" button.

## Permissions

The Summary page follows the [access control rules for deployed forms](../form-runner/access-control/deployed-forms.md). This means that a user accessing the Summary page will only see the data to which she has access.
