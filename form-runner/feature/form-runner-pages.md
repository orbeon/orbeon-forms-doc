# Form Runner pages

## Introduction

Form Runner provides several pages to interact with forms and data. This page provides a summary of the main pages available.

## Landing page

The Landing page is the main entry point to Form Runner. It provides quick access to published forms, Form Builder, and administrative pages.

- **Documentation**: [Landing page](landing-page.md)
- **Availability**: Since [Orbeon Forms 2022.1](../../release-notes/orbeon-forms-2022.1.md).

## Published Forms page

The Published Forms page lists all the published forms that are available to the current user.

- **Documentation**: [Published Forms page](published-forms-page.md)
- **Availability**: Since [Orbeon Forms 2022.1](../../release-notes/orbeon-forms-2022.1.md).

## Forms Admin page

The Forms Admin page (`/fr/admin`) allows administrators and form authors to manage published forms, including making them available or unavailable, upgrading them, and deleting them.

- **Documentation**: [Forms Admin page](forms-admin-page.md)
- **Availability**: Since [Orbeon Forms 2022.1](../../release-notes/orbeon-forms-2022.1.md).

## Configuration, Admin Console, and Analytics pages

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

Orbeon Forms also provides built-in administrative and operational pages:

- **[Configuration page](../../configuration/configuration-ui.md)** (`/fr/orbeon/configuration/new`): Manage configuration properties, themes, permissions, and encrypted secrets directly in the browser.
- **[Admin Console](admin-console.md)** (`/fr/console`, Orbeon Forms PE): Inspect live JVM heap memory, caches, disk stores, and active XForms documents.
- **[Forms Analytics](forms-analytics.md)** (`/fr/analytics`, Orbeon Forms PE): Track form sessions, submissions, errors, abandonment, and timings across your deployment.
- **[Form Data Analytics](form-data-analytics.md)** (`/fr/<app>/<form>/analytics`, Orbeon Forms PE): Explore interactive charts and statistics over submitted data for any published form.
- **Access control documentation**: [Access control for built-in and admin pages](../access-control/pages.md)

![Orbeon Forms Admin Console](../images/admin-console-overview.webp)

## Home page

The Home page was the main entry point to Form Runner until [Orbeon Forms 2021.1](../../release-notes/orbeon-forms-2021.1.md). It has been replaced by the Landing page, Published Forms page, and Forms Admin page.

- **Documentation**: [Home page](home-page.md)
- **Availability**: Until [Orbeon Forms 2021.1](../../release-notes/orbeon-forms-2021.1.md).

## Summary page

The Summary page lists the data collected for a specific form. It allows users to view, edit, and create new data entries.

- **Documentation**: [Summary page](summary-page.md)

## Detail page

The Detail page is where users create, edit, and view form data. It operates in several modes, such as `new`, `edit`, and `view`.

- **Documentation**: [Form Runner Detail page modes](detail-page-modes.md)

## See also

- [Form Runner Detail page modes](detail-page-modes.md)
- [Linking to your forms](../link-embed/linking.md)
- [Form Runner Integration](../overview/integration.md)
- [Form Builder Integration](../../form-builder/integration.md)