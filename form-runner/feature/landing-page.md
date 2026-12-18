# Form Runner Landing page

## Availability

[\[SINCE Orbeon Forms 2022.1\]](../../release-notes/orbeon-forms-2022.1.md)

## Introduction

The Landing page is organized in cards which provide quick access to:

* Quick links, including Form Builder and the Administration page
* Your published forms
* Your in-progress Form Builder forms
* Demo forms

![The redesigned Form Runner Landing page](../images/landing-2026-light.webp)

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

The Landing page has been redesigned as a modern hub for both form users and administrators:

* **Modernized cards, icons, and sticky columns**: Subgrid-aligned cards, updated icons, aligned columns with sticky primary columns on form data cards, a lazy-loaded Demos tab, and thumbnails (including a default thumbnail for Form Builder).
* **Unified Published & In-Progress forms cards**: Combine published forms and Form Builder in-progress forms on a single card with hover/footer actions and a `+ New Form` toolbar button.
* **Quick Links & Admin menu**: Compact Quick Links cards and an Admin card/navbar menu (shown across pages when authorized) group administrative shortcuts (Forms Admin, [Admin Console](admin-console.md), [Forms Analytics](forms-analytics.md), [Configuration](../../configuration/configuration-ui.md)), configurable via the visual Landing Cards editor in the Configuration page.
* **Sorting, in-place refresh, and direct `/new` links**: Sort form data cards directly, refresh cards in place without reloading the page, link quick links straight to `/new` pages, and enforce the `list` permission on data cards.

![Form Runner Landing page in dark mode](../images/landing-2026-dark.webp)

Some cards directly list content, including the list of published forms and the list of in-progress Form Builder forms.

You can configure whether you want to have a particular card on the Landing page. For example, you can hide the demo forms for production deployment.

All Form Runner and Form Builder navigation bars now provide a direct link to the Landing page. This can be disabled if not desired.

![Landing page navigation](../images/fr-landing-page-nav.webp)

## Configuration properties

The following property controls which cards are shown on the Landing page:

```xml
<property
    as="xs:string"
    name="oxf.fr.landing.cards"
    value="quick-links published-forms form-builder-forms demo-forms"/>
```

[\[SINCE Orbeon Forms 2024.1\]](../../release-notes/orbeon-forms-2024.1.md)

You can add cards showing the latest data for specific forms. You do so by adding a token of the form `$app/$form/$version`, where:

* `$app` is the application name
* `$form` is the form name
* `$version` is the form version

For example, to show the latest data for the form `acme/sales/1`, you would use:

```xml
<property
    as="xs:string"
    name="oxf.fr.landing.cards"
    value="quick-links published-forms form-builder-forms acme/sales/1"/>
```

[\[SINCE Orbeon Forms 2024.1.1\]](../../release-notes/orbeon-forms-2024.1.1.md)

The following property controls the number of rows available on cards shown on the Landing page:

```xml
<property
    as="xs:integer"
    name="oxf.fr.landing.page-size"
    value="8"/>
```

[\[SINCE Orbeon Forms 2024.1.3\]](../../release-notes/orbeon-forms-2024.1.3.md)

The `oxf.fr.landing.cards` property can now be in JSON format and specify more options for cards. Here is an example:

```json
[
  {
    "card-type": "quick-links"
  },
  {
    "card-type": "published-forms",
    "title": "landing.titles.demo-forms",
    "description": "landing.descriptions.demo-forms",
    "thumbnail": "/apps/fr/style/images/orbeon/sports-car.svg",
    "app": "orbeon",
    "sort-by": "title"
  },
  {
    "card-type": "published-forms",
    "title": "landing.titles.demo-features",
    "description": "landing.descriptions.demo-features",
    "thumbnail": "/apps/fr/style/images/orbeon/checkboxes.svg",
    "app": "orbeon-features",
    "sort-by": "title",
    "link-to": "new"
  },
  {
    "card-type": "published-forms",
    "title": "landing.titles.published-forms",
    "description": "landing.descriptions.published-forms",
    "thumbnail": "/apps/fr/style/images/orbeon/book.svg",
    "sort-by": "last-modified",
    "link-to": "summary new"
  },
  {
    "card-type": "form-data",
    "thumbnail": "/apps/fr/style/images/orbeon/library.svg",
    "app": "orbeon",
    "form": "builder",
    "version": 1
  } ,
  {
    "card-type": "form-data",
    "app": "orbeon",
    "form": "bookshelf",
    "version": 1
  }
]
```

The following card types are available:

* `card-type` (string, required): type of card; possible values are:
  * `quick-links`: quick links card
  * `published-forms`: published forms card
  * `form-data`: form data card

For each card type, the following options are available:

* `quick-links` card options: none
* `published-forms` card options:
  * `title` (required): title of the card
  * `description` (required): description of the card
  * `thumbnail` (required): URL of the thumbnail image for the card
  * `app` (string, optional): application name to filter forms; if not specified, all applications are shown
  * `link-to` (string, optional): whether entries link to the `new` and/or `summary` page
      * [\[SINCE Orbeon Forms 2025.1.3\]](/release-notes/orbeon-forms-2025.1.3.md)
      * either `new` or `summary` or both
      * if not specified, defaults to `summary` only
      * form permissions are checked
          * linking only occurs if the user has permission to access the link with current permissions
          * specifying two tokens allows defaulting to the second token if the first one is not allowed, for example:
              * `new summary`
              * user has `list` permission but not `create` permission for a given form
              * so the link will point to the `summary` page instead of the `new` page
  * `sort-by` (string, optional): how to sort the forms; possible values
    * [\[SINCE Orbeon Forms 2025.1.3\]](/release-notes/orbeon-forms-2025.1.3.md) 
    * `title`: sort by form title
    * `last-modified`: sort by last modified date/time
    * `created`: sort by created date/time
    * `app-name`: sort by application name
    * `form-name`: sort by form name
  * `sort-direction` (string, optional): sort direction if `sort-by` is specified
    * [\[SINCE Orbeon Forms 2025.1.3\]](/release-notes/orbeon-forms-2025.1.3.md)
    * possible values
      * `ascending`: ascending order
      * `descending`: descending order
    * default: `descending` for date/times, `ascending` for title
* `form-data` card options:
  * `app` (string, required): application name
  * `form` (string, required): form name
  * `version` (integer, required): form version
  * `thumbnail` (string, optional): URL of the thumbnail image for the card, used if the form definition doesn't have a thumbnail

For the `form-data` cards, the title and description are taken from the form definition.

Titles and descriptions shown above use Form Runner resources. You can also specify them directly as strings, by language code:

```json
{
  "title": {
    "en": "My Title",
    "fr": "Mon Titre",
    "_": "My Title [TODO: localize]"
  },
  "description": {
    "en": "My Description",
    "fr": "Ma Description",
    "_": "My Description [TODO: localize]"
  }
}
```

The special `"_"` language code is used as a fallback when the user's language is not found.

[\[SINCE Orbeon Forms 2025.1\]](../../release-notes/orbeon-forms-2025.1.md)

## See also

* [Published Forms page](published-forms-page.md)
* [Forms Admin page](forms-admin-page.md)
* [Summary page](summary-page.md)
  * [Summary page configuration properties](../../configuration/properties/form-runner-summary-page.md)
  * [Summary page buttons and processes](../advanced/buttons-and-processes/summary-page-buttons-and-processes.md)
  * [Form Builder Summary page](../../form-builder/summary-page.md)
* [Access control for built-in and admin pages](../access-control/pages.md#landing-page)
* [Access control for deployed forms](../access-control/deployed-forms.md)
* [Form Builder permissions](../access-control/editing-forms.md#form-builder-permissions)
* [Versioning](versioning.md)
* [Control Settings dialog](../../form-builder/control-settings.md)
* Blog post: [Summary page versioning support](https://blog.orbeon.com/2019/05/summary-page-versioning-support.html)
