# Admin Console

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

This is an Orbeon Forms PE feature.

## Overview

The **Admin Console** (`/fr/console`) gives administrators a real-time view into the health, memory consumption, caches, and active XForms documents of a running Orbeon Forms server—directly from the browser, without attaching external JVM profilers.

You can open the Admin Console from the **Admin** menu in the navigation bar or from the Admin card on the [Landing page](landing-page.md).

![Orbeon Forms Admin Console](../images/admin-console-overview.webp)

## Access control

Access to `/fr/console` is **denied by default**. Grant access to specific user roles using the `oxf.fr.console.roles` property (either in `properties-local.xml` or via the [Configuration page](../../configuration/configuration-ui.md)).

For details, see [Access control for built-in and admin pages](../access-control/pages.md).

## Summary overview cards

At the top of the Admin Console, four summary cards show live metrics and historical trend sparklines (when history sampling is enabled):

* **JVM Heap Memory**: Current used heap, committed heap, maximum heap, and utilization percentage.
* **Estimated Cache Heap**: Aggregate estimated heap footprint across all Orbeon Forms caches and state stores.
* **Cache Disk Stores**: Active disk-backed cache stores (such as Infinispan SIFS stores) and on-disk storage footprint.
* **Sessions & Live Documents**: Active HTTP sessions and live XForms documents currently held in state stores.

## Console tabs

### Caches & State Stores

Displays a sortable table of every Orbeon Forms cache and state store (such as `xforms.state`, `xforms.static-state`, `xforms.resources`, `xforms.xbl`, `xforms.xpath`, and pipeline caches), including:

* Backing cache engine
* In-memory (heap) and total entry counts
* Configured limits and expiration policies
* Estimated heap size and disk store footprint
* Hit/miss counts, hit rate percentage, and evictions
* Direct management actions (such as inspecting or clearing eligible caches)

### XForms Static States

Lists compiled XForms static states currently cached in memory, showing form/request path, control count, model count, template size, and static DOM footprint. This helps identify forms with large compiled footprints or unexpectedly duplicated static states.

### Live XForms Documents

Shows currently active XForms document instances grouped by request path or individually, helping administrators monitor concurrent usage and spot leaked or unusually long-lived sessions.

### JVM & Runtime

Displays JVM runtime metadata, memory flags, individual JVM memory pools (Eden, Survivor, Old Gen, Metaspace, Code Cache), and garbage collector activity (collection counts and cumulative pause times).

![Admin Console JVM & Runtime tab](../images/admin-console-jvm.webp)

## Configuration properties

The Admin Console collects lightweight in-memory metric samples to power its overview trend charts. You can tune or disable history sampling with the following properties:

```xml
<property
    as="xs:boolean"
    name="oxf.fr.console.history.enable"
    value="true"/>
<property
    as="xs:string"
    name="oxf.fr.console.history.sample-interval"
    value="15s"/>
```

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `oxf.fr.console.roles` | `xs:string` | `""` | Space-separated list of roles allowed to access `/fr/console` (denied by default when empty). |
| `oxf.fr.console.history.enable` | `xs:boolean` | `true` | Enable or disable periodic metric sampling for Admin Console trend charts. |
| `oxf.fr.console.history.sample-interval` | `xs:string` | `15s` | Sampling interval (e.g. `15s`, `1m`) for Admin Console metric history. |

## See also

* [Access control for built-in and admin pages](../access-control/pages.md)
* [Orbeon Forms caches](../../installation/caches.md)
* [Memory and threads troubleshooting](../../configuration/troubleshooting/memory-and-threads.md)
* [Forms Analytics](forms-analytics.md)
* [Configuration page](../../configuration/configuration-ui.md)
