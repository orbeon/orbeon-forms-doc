# Forms Analytics

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

This is an Orbeon Forms PE feature.

## Overview

The **Forms Analytics** console (`/fr/analytics`) gives administrators and form owners deployment-wide visibility into how forms are being used: active sessions, form openings, completions, errors, abandonment, submitted data volume, published forms inventory, user activity, and request timings.

You can open Forms Analytics from the **Admin** menu in the navigation bar or from the Admin card on the [Landing page](landing-page.md).

![Orbeon Forms Analytics console](../images/forms-analytics-overview.webp)

## Access control

Access to `/fr/analytics` is **denied by default**. Grant access using the `oxf.fr.analytics.roles.*.*` property (configured in `properties-local.xml` or via the [Configuration page](../../configuration/configuration-ui.md)).

For details, see [Access control for built-in and admin pages](../access-control/pages.md).

## Filters and controls

At the top of the page, you can filter and refresh the metrics in place:

* **Application** and **Form** searchable dropdowns to narrow analytics to a specific application or form.
* **Time window** selector (such as last 24 hours, 7 days, or 30 days).
* **Auto-refresh** interval selector and manual **Refresh** button.
* Toggle to show or hide visual charts alongside tables.

## Analytics tabs

Forms Analytics organizes metrics across five tabs:

* **Form Sessions**: Tracks active sessions, a session funnel (opened, saved, submitted, errored, abandoned), and recent session activity per form.
* **Submitted Data**: Summarizes persisted form submissions by form, application, and [workflow stage](workflow-stage.md), with links to each form's [Form Data Analytics](form-data-analytics.md) page.
* **Published Forms**: Lists deployed form definitions, versions, and compiled form definitions currently cached in memory.
* **Users**: Shows top submitting users and currently active users (when `oxf.fr.analytics.show-usernames` is enabled).
* **Timings**: Breaks down processing timings across categories so you can spot slow forms or backend bottlenecks.

## Configuration properties

```xml
<property
    as="xs:boolean"
    name="oxf.fr.analytics.enable"
    value="true"/>
<property
    as="xs:string"
    name="oxf.fr.analytics.roles.*.*"
    value=""/>
<property
    as="xs:boolean"
    name="oxf.fr.analytics.show-usernames"
    value="true"/>
<property
    as="xs:integer"
    name="oxf.fr.analytics.max-active-sessions"
    value="20000"/>
<property
    as="xs:integer"
    name="oxf.fr.analytics.max-recent-sessions"
    value="500"/>
```

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `oxf.fr.analytics.enable` | `xs:boolean` | `true` | Enable or disable runtime analytics collection. |
| `oxf.fr.analytics.roles.*.*` | `xs:string` | `""` | Space-separated roles allowed to access `/fr/analytics` and `/fr/<app>/<form>/analytics`. Can be scoped per application and form. |
| `oxf.fr.analytics.show-usernames` | `xs:boolean` | `true` | Whether to display usernames in the Users tab and recent session tables. Set to `false` for privacy-sensitive deployments. |
| `oxf.fr.analytics.max-active-sessions` | `xs:integer` | `20000` | Maximum number of active sessions tracked in memory. |
| `oxf.fr.analytics.max-recent-sessions` | `xs:integer` | `500` | Maximum number of recent completed/abandoned sessions retained in memory. |

## See also

* [Form Data Analytics](form-data-analytics.md)
* [Admin Console](admin-console.md)
* [Access control for built-in and admin pages](../access-control/pages.md)
