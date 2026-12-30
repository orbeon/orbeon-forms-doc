# Demo forms

## Overview

Orbeon Forms ships with a rich library of built-in demo and feature-showcase forms so you can explore capabilities immediately—both as an end user in Form Runner and as a form author in Form Builder.

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md) Built-in forms are organized into three dedicated application namespaces:

- **`orbeon-demos`**: 24 realistic, end-to-end forms spanning healthcare, finance, government, HR, insurance, and everyday workflows.
- **`orbeon-features`**: 16 focused forms demonstrating specific Form Runner and Form Builder capabilities (controls, formulas, repeats, actions, services, wizard navigation, validation, and more).
- **`_`** (`_/library`): The global section library providing reusable section templates shared across demo forms.

All built-in demo and feature forms include both **English** and **French** localizations (with additional languages on selected forms, including RTL Arabic on *Travel & Expense Report* and Italian on *Soccer Camp Registration*), vector form thumbnails, and sample datasets.

## Accessing demo forms

- **Landing page**: Open the Form Runner [Landing page](landing-page.md) (`/fr/`) and select the **Demos** tab.
- **Direct URLs**: Open any demo form directly at `/fr/orbeon-demos/<form-name>/new` or `/fr/orbeon-features/<form-name>/new` (or `/summary` to browse sample records).
- **Form Builder**: Open any demo form in Form Builder from the Form Builder Summary page to inspect its layout, controls, formulas, services, and actions—or use it as a starting template.

## Real-world demo forms (`orbeon-demos`)

| Form name | Title | Languages | Highlights |
|---|---|---|---|
| `auto-insurance-claim` | Auto Insurance Claim | `en`, `fr` | Multi-step wizard with short labels, vehicle impact markup (`fr:wpaint`), conditional collision/injury steps, repeated grids, multi-level constraints, live net payout calculation, typed signature (PE), agreement checkbox, QR claim pass (`fr:qr-code`). |
| `bookshelf` | Bookshelf | `en`, `fr` | Personal library tracker with cover image attachment, reading progress switch, star ratings, tags, partial dates, rich-text reviews, repeated grid, and section templates. |
| `building-permit` | Building Permit Application | `en`, `fr` | Complex multi-column permit form with nested grids/subsections, explanatory texts, global section templates, US phone/date/currency fields, conditional validation/visibility/read-only rules, and typed signature (PE). |
| `clinical-intake` | Clinical Triage & Vitals Assessment | `en`, `fr` | Outpatient/emergency triage with masked MRNs (`fr:masked-input`), partial onset dates (`fr:partial-date`), 0–10 pain scales (`fr:scale`), unit-converting height/weight/temperature (`fr:quantity`) with live BMI calculation, clinical warning thresholds, repeated medication grid, and typed signature (PE). |
| `corporate-onboarding` | Corporate KYC & Account Onboarding | `en`, `fr` | Institutional onboarding with ISO 17442 LEI (`fr:lei`) & IBAN (`fr:iban`) validation, country picker (`fr:country`), grouped NACE sector codes, drag-and-drop repeated UBO table, file attachments, percentage/currency validation, AML agreement checkbox, and typed signature (PE). |
| `dmv-14` | Notice of Change of Address | `en`, `fr` | California DMV-14 address change wizard with short labels, PDF template output, custom California license plate control, repeated vehicle/vessel grid, section templates, calculations, and typed signature (PE). |
| `document-request` | Document Request | `en`, `fr` | Simple document request form demonstrating reusable section templates from the global library. |
| `emergency-medical-consent` | Consent for Emergency Medical Treatment | `en`, `fr` | Minor emergency medical treatment consent form with explanatory text, global library section template, date, and typed signature (PE). |
| `expense-report` | Travel & Expense Report | `en`, `fr`, `es`, `de`, `ar` | Multilingual (including RTL Arabic) travel expense report with date ranges (`fr:date-range`), country selector, grouped GL codes, receipt image uploads, policy warning constraints, repeated expense grid with automatic corporate-card deduction, agreement checkbox, and typed signature (PE). |
| `feedback` | Feedback Form | `en`, `fr` | Simple feedback form with PDF template, section template, US phone, dropdown/radio selection, and comments. |
| `grant-application` | Research & Innovation Grant Proposal | `en`, `fr` | Free-navigation grant proposal wizard with short labels, numeric steppers (`fr:number-stepper`), tags, character-counted abstracts, rich-text scientific narratives, live investigator dropdowns populated from repeated grids, track-capped budget validation, file attachments, agreement checkbox, and typed signature (PE). |
| `health-history` | Health History | `en`, `fr` | Healthcare intake form with section template, open-selection, yes/no questions, repeated grid, required answers, and typed signature (PE). |
| `inventory` | Inventory Form | `en`, `fr` | Collection cataloging form with currency/number calculations, image and file attachments, open-selection, date, and section templates. |
| `invoice` | Invoice | `en`, `fr` | Business invoice with logo image, reusable US address section templates, drag-and-drop repeated line items, initial values, and automatic subtotal, tax percentage, and total calculations. |
| `medical-record-amendment` | Medical Record Amendment | `en`, `fr` | Medical record amendment request showcasing section templates, repeated grids, and conditionally visible controls. |
| `pta-payment-authorization` | PTA Payment Authorization/Request for Reimbursement | `en`, `fr` | PDF template with checkbox mapping, typed signatures (PE), multiple attachments, repeated expense grid with totals/constraints, section templates, and a collapsed-by-default section. |
| `pta-remittance` | Springfield PTA Remittance Form | `en`, `fr` | PTA council remittance form with PDF template, currency/number calculations, checkboxes, explanatory text, and section templates. |
| `public-records` | Public Records Act Request Form | `en`, `fr` | Based on the California Public Records Act Request Form; shows merged section templates, typed signature (PE), repeated grid with max repetitions, conditional fields, and PDF template with custom field names. |
| `safety-inspection` | Facility Safety & Equipment Inspection | `en`, `fr` | Field EHS inspection checklist with unit-converting quantities (`fr:quantity`), durations (`fr:duration`), compliance matrix with live percentage score, floor plan markup (`fr:wpaint`), audio & image attachments, repeated sections with dynamic iteration headers, switches, and typed signature (PE). |
| `soccer-camp-registration` | Soccer Camp Registration | `en`, `fr`, `it` | Trilingual youth summer soccer camp registration with section templates, conditional visibility, switches, checkboxes, phone, agreement checkbox, and typed signature (PE). |
| `survey` | Customer Satisfaction Survey | `en`, `fr` | Survey featuring left-aligned labels in dedicated grid cells alongside Scale rating controls (`fr:scale`) and section templates. |
| `vendor-application` | Vendor Application | `en`, `fr` | Based on California DS 1890; demonstrates merged section templates, US SSN and EIN controls, typed signature (PE), conditional validation/required rules, and PDF template with custom field names. |
| `w4` | W-4 Employee's Withholding Certificate | `en`, `fr` | IRS W-4 multi-step wizard with short labels, PDF template output, US SSN, currency calculations, conditional visibility, explanatory texts, section templates, and typed signature (PE). |
| `w9` | W-9 Request for Taxpayer Identification Number and Certification | `en`, `fr` | IRS W-9 wizard with short labels, PDF template output, US SSN & EIN controls, conditional visibility/required logic, section templates, and typed signature (PE). |

## Feature showcase forms (`orbeon-features`)

All 16 feature showcase forms are localized in English (`en`) and French (`fr`):

| Form name | Title | Highlights |
|---|---|---|
| `controls` | All Form Controls | Comprehensive catalog of built-in Form Builder controls (text, Markdown, masked/code inputs, quantities, steppers, sliders, dates/ranges/durations, selection controls, signatures (PE) & consent, image annotation, audio/video/image/file attachments, QR/barcodes). |
| `copy-action` | Action to Copy Complex Content | Demonstrates the `<fr:copy-content>` action across repeated grids and sections. |
| `dependent-dropdowns` | Dependent Dropdowns | Cascading dynamic dropdowns (`fr:databound-select1`) populated from HTTP services (US State → City → ZIP Code). |
| `dynamic-logic` | Initial vs. Calculated Values, Visibility & Live Rollups | Compares editable Initial Values (`xxf:default`) vs. live Calculated Values, conditional visibility, dynamic read-only locking, repeated row rollups, and template parameters. |
| `formulas` | Examples of Formulas | XPath formulas for calculations and validations on Booleans, numbers, checkboxes, dates, times, and IBAN/ISIN/LEI validators. |
| `image-annotation` | Image Annotation | Freehand markups, arrows, shapes, and callouts on an image (`fr:wpaint`) with live read-only mode toggling. |
| `master-detail` | Master-Detail | Synchronized master-detail repeats with per-iteration wizard paging, dynamic repetition labels, form-level buttons/processes, and Confirmation Page with PDF download. |
| `nobel-prizes` | List of Nobel prizes | Calls an external JSON API via HTTP service and populates a repeated grid/section using Actions syntax. |
| `placeholders` | Appearance of Labels Inline or as Placeholders | Compares controls that support inline/placeholder labels and hints. |
| `repeated-grids` | Appearance of Repeated Grids | Matrix of repeated grid appearances: single-row vs. multi-row, full vs. minimal, numbered vs. unnumbered, read-write vs. read-only. |
| `repeats-in-practice` | Repeats in Practice: Grids, Nested Sections & Drag-and-Drop | Single-row tables with frozen baseline rows, multi-row card repeats, repeated sections with dynamic iteration headers & nested grids, drag-and-drop reordering, and `<fr:copy-content>` seeding. |
| `selection-controls` | Selection Controls in Practice | Selection appearances, open-selection controls, and all 5 choice sources: Static List, HTTP Service, Dataset, Repeated Grid/Section, and XPath Expression. |
| `services-and-actions` | HTTP Services, Shared Datasets & Actions | Loading a shared Dataset once on form load, cascading HTTP lookups, and populating repeated grids on demand from an Action button. |
| `specialized-inputs` | Quantities, Dates, Masks & Rich Text Controls | Unit-converting quantities, numeric steppers, sliders, partial dates, date ranges, durations, masked inputs, tags, clipboard copy, rich text, and live QR/barcodes. |
| `validation-and-alerts` | Validation, Constraints & Multi-Level Alerts | Error/Warning/Info alert severities, multiple named constraints per field, IBAN/LEI/ISIN & mask validators, excluded blackout dates, conditional required rules, and cross-row repeat validations. |
| `wizard-and-navigation` | Wizard Modes, Section Status & Conditional Steps | Multi-page Wizard view with left-hand ToC, short labels, section status indicators, individually navigable subsections, conditional steps, and live QR pass summary. |

## Global section library (`_/library`)

The global section library (`_/library`, English and French) contains reusable address and contact section templates used across the `orbeon-demos` forms. See [Section templates](../../form-builder/section-templates.md) for how to create and maintain your own libraries.

## See also

- [Form Runner Landing page](landing-page.md)
- [Form Runner components](../component/README.md)
- [Section templates](../../form-builder/section-templates.md)
