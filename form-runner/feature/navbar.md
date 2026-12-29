# Form Runner navigation bar

## Introduction

The Form Runner navigation bar shows at the top of the page when Orbeon Forms is not [embedded](../link-embed/) within another application.

![Form Runner navigation bar](../images/fr-navbar.webp)

It features the following elements:

* The logo, which can be customized
* The form title
  * This always shows
* The "Skip to main content" link
  * [\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md), 2025.1.4
  * visually hidden until focused via keyboard, allowing keyboard and screen reader users to bypass the navigation bar
  * enabled by default
* The language selector
* The color scheme selector
  * [\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)
  * this is enabled by default
* Search navigation (Previous / Next)
  * [\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)
  * this is enabled by default
  * available on the Detail page in Edit/View modes when opened from the Summary page
* The Admin menu
  * [\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)
  * this is enabled by default and shown only when the user is authorized for at least one administrative or analytics page
* The login menu
  * \[SINCE Orbeon Forms 2018.2]
  * this is disabled by default
* The link to the Landing page
  * [\[SINCE Orbeon Forms 2022.1\]](../../release-notes/orbeon-forms-2022.1.md)
  * this is enabled by default
* The Revision History button
  * [\[SINCE Orbeon Forms 2023.1\]](../../release-notes/orbeon-forms-2023.1.md)
  * this is disabled by default
  * available only on the Detail page in Edit mode
* The Share button
  * [\[SINCE Orbeon Forms 2023.1\]](../../release-notes/orbeon-forms-2023.1.md)
  * this is disabled by default
  * available only on the Detail page in Edit/View modes
* The attachment quota indicator
  * [\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)
  * this is disabled by default
  * available on the Detail page in New/Edit/Test modes when a form-level maximum aggregate attachment size is configured

## Configuration

### Logo

See [Default logo](../../configuration/properties/form-runner.md#default-logo) for details.

### Skip to main content link

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md), 2025.1.4

To help keyboard and screen reader users bypass the navigation bar (WCAG 2.4.1 Bypass Blocks), Form Runner renders a **Skip to main content** link as the first focusable element in the navigation bar. It remains visually hidden until it receives keyboard focus, and activating it moves focus directly to the start of the main page content (`#fr-main-content`).

The link is enabled by default on standalone Form Runner pages, and is automatically omitted when Form Runner is [embedded](../link-embed/), when generating PDF output, or when the header is hidden via `oxf.fr.detail.hide-header.*.*`.

You can disable it globally by setting the following property to `false`:

```xml
<property
    as="xs:boolean"
    name="oxf.fr.navbar.skip-to-main-content.enable"
    value="false"/>
```

### Language selector

The language selector is enabled by default. You can disable it globally by setting the following property to `false`:

```xml
<property
    as="xs:boolean"
    name="oxf.fr.navbar.language-selector.enable"
    value="false"/>
```

### Color scheme selector

For more details on dark mode and runtime color scheme resolution, see [Dark mode](dark-mode.md).

### Search navigation

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

When you open a document from the [Summary page](summary-page.md) (by clicking a row or using the Review button), the active search criteria (free-text search, structured control and metadata filters, sort order, form version, and drafts filter) are passed to the Detail page via the `fr-search` and `fr-search-pos` URL query parameters.

The navigation bar then displays First / Previous / Next / Last controls along with the current position and total count of matching documents (for example `2 / 24`):

![Search navigation in the Form Runner navigation bar](../images/navbar-search-navigation.webp)

* Clicking **Previous** or **Next** re-runs the search to account for concurrent changes and navigates directly to the adjacent matching document.
* If the current document no longer matches the search (for example, after editing a filtered field or changing its workflow stage), the last-known position is used so you can still step cleanly to the next or previous remaining matching document.
* Per-document permissions and draft status are respected: in `edit` mode, a read-only neighbor opens in `view` mode; in `view` mode, navigation stays in `view` mode.
* Switching between `edit` and `view` modes preserves the search context, and clicking the **Summary** button passes `fr-search` and `fr-search-pos` back to the Summary page so your search criteria, sort order, and page are restored.

Search navigation in the navbar is enabled by default (except in Form Builder). You can disable it by app/form using the following property:

```xml
<property
    as="xs:boolean"
    name="oxf.fr.navbar.search-navigation.enable.*.*"
    value="false"/>
```

You can also place `search-prev` and `search-next` buttons in the Detail page button bar via `oxf.fr.detail.buttons.*.*` or use the `search-prev` and `search-next` actions in custom processes. See [Predefined buttons, processes and dialogs](../advanced/buttons-and-processes/predefined.md) and [Form Runner actions](../advanced/buttons-and-processes/actions-form-runner.md).

### Admin menu

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

When a user is authorized for at least one administrative or analytics page (**Forms Admin**, **Configuration**, **System Console**, or **Forms Analytics**), the navigation bar displays an **Admin** dropdown listing only the pages that user is allowed to open. You can disable this menu globally by setting:

```xml
<property
    as="xs:boolean"
    name="oxf.fr.navbar.admin-menu.enable"
    value="false"/>
```

See [Access control for built-in and admin pages](../access-control/pages.md#navigation-bar-admin-menu) for details.

### Login menu

\[SINCE Orbeon Forms 2018.2]

See [Login & Logout](../access-control/login-logout.md) for details.

### Landing page link

[\[SINCE Orbeon Forms 2022.1\]](../../release-notes/orbeon-forms-2022.1.md)

This link points to the Landing page. It is enabled by default, but you can disable it globally by setting the following property to `false`:

```xml
<property
    as="xs:boolean"
    name="oxf.fr.navbar.home-link.enable"
    value="false"/>
```

### Revision History button

[\[SINCE Orbeon Forms 2023.1\]](../../release-notes/orbeon-forms-2023.1.md)

This button opens the Revision History pane. It is disabled by default, but you can enable it or disable it by app/form by setting the following property to `true`:

```xml
<property
    as="xs:boolean"
    name="oxf.fr.navbar.revision-history.enable.*.*"
    value="true"/>
```

Form Builder explicitly disables it by default, so if you'd like to enable the Revision History button for Form Builder, you must explicitly enable it:

```xml
<property
    as="xs:boolean"
    name="oxf.fr.navbar.revision-history.enable.orbeon.builder"
    value="true"/>
```

### Share button

[\[SINCE Orbeon Forms 2023.1\]](../../release-notes/orbeon-forms-2023.1.md)

See [Token-based permissions](../access-control/tokens.md#using-the-share-dialog) for details.

### Attachment quota indicator

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

When a form has a [maximum aggregate attachment size](../../configuration/properties/form-runner-attachments.md#maximum-aggregate-attachment-size-forms) configured (via Form Settings or `oxf.fr.detail.attachment.max-size-aggregate-per-form.*.*`), the navigation bar can display a live attachment quota indicator with a progress bar, the remaining and total allowed attachment size, and a tooltip showing used, total, and remaining capacity. The indicator updates automatically as files are uploaded or removed.

The attachment quota indicator is disabled by default. You can enable it globally or by app/form using:

```xml
<property
    as="xs:boolean"
    name="oxf.fr.navbar.attachment-quota.enable.*.*"
    value="true"/>
```

It is only shown on non-embedded Detail pages in `new`, `edit`, and `test` modes when a form-level maximum aggregate attachment size is set.

## See also

* [Default logo](../../configuration/properties/form-runner.md#default-logo)
* [Dark mode](dark-mode.md)
* [Access control for built-in and admin pages](../access-control/pages.md)
* [Login & Logout](../access-control/login-logout.md)
* [Token-based permissions](../access-control/tokens.md#using-the-share-dialog)
* [Revision history](revision-history.md)
