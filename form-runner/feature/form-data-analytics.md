# Form Data Analytics

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

This is an Orbeon Forms PE feature.

## Overview

The **Form Data Analytics** page (`/fr/<app>/<form>/analytics`) provides per-form visual analytics over submitted records for any published form. Instead of exporting data to a spreadsheet for basic reporting, form owners and analysts can immediately inspect submission volume, field completion rates, answer distributions, and numeric or date statistics directly in Form Runner.

![Form Data Analytics for the Customer Satisfaction Survey demo form](../images/form-data-analytics-survey.webp)

## Access control

Access to `/fr/<app>/<form>/analytics` is **denied by default** and controlled by `oxf.fr.analytics.roles.<app>.<form>`. Because this property supports application and form wildcards, you can grant analysts access to specific forms without granting access to the deployment-wide `/fr/analytics` console.

For details, see [Access control for built-in and admin pages](../access-control/pages.md).

## What is analyzed

Form Data Analytics aggregates persisted, **indexed** fields of a form (controls configured with **Show on Summary page** or **Allow Bulk Edit / Search** in Form Builder, or indexed metadata).

### Summary overview

Top-level KPI cards summarize:

* **Submitted Records**: Total count of matching persisted data records.
* **Indexed Fields**: Number of form fields included in the analytics breakdown.
* **Average Field Fill Rate**: Mean percentage of non-empty values across indexed fields.
* **Latest Activity**: Timestamp of the most recent submission or update.

### Per-field breakdowns

Each indexed control is rendered with a tailored visualization and statistics appropriate to its control type:

* **Yes/No & Boolean controls**: Distribution bar/donut chart with counts and percentages for Yes, No, and empty values.
* **Single- and multiple-choice controls** (Dropdowns, Radio Buttons, Checkboxes, Choice Cards, Star Rating, Scale, Country, etc.): Interactive bar charts and value frequency tables displaying localized choice labels, counts, and share of responses.
* **Numeric controls** (Number, Currency, Percentage, Quantity, Range Slider, Numeric Stepper): Summary statistics including **minimum**, **average**, **median**, **maximum**, and **sum**, plus distribution breakdown.
* **Date and Time controls**: Earliest date, latest date, date range span, and timeline distribution.
* **Text controls**: Fill rate and top recurring values.

## Accessing Form Data Analytics

You can navigate to a form's analytics page in three ways:

1. Directly via URL: `/fr/<app>/<form>/analytics` (optionally with `?form-version=<n>`).
2. From the [Forms Analytics](forms-analytics.md) console (**Submitted Data** tab).
3. From the form's Summary page or Landing page shortcuts when authorized.

## See also

* [Forms Analytics](forms-analytics.md)
* [Access control for built-in and admin pages](../access-control/pages.md)
* [Form Runner Summary page](summary-page.md)
