# Static and dynamic dropdown component

[\[SINCE Orbeon Forms 2019.1\]](../../release-notes/orbeon-forms-2019.1.md)

## Possible combinations

Combinations of static vs. dynamic, with vs. without search:

|                | Static                         | Dynamic                         |
| -------------- | ------------------------------ | ------------------------------- |
| Without search | Static dropdown without search | Dynamic dropdown without search |
| With search    | Static dropdown with search    | Dynamic dropdown with search    |

### Static vs. Dynamic

In the Form Builder Toolbox you'll find two dropdown components, as shown in the screenshot below.

* The _Static Dropdown_ (or simply _Dropdown_, depending on the Orbeon Forms version) is for cases when the form author wants to provide, ahead of time, the list of all the different choices users will be able to choose from.
* The _Dynamic Dropdown_ where the list of choices will be loaded at runtime from a service you provide.

Typically, you'll want to use the Static Dropdown for cases where the number of choices is limited, and doesn't change much over time, and the Dynamic Dropdown for cases where you have a long list of choices and/or those choices can change over time.

If users need to select more than one choice, enable **Multiple** selection on a **Dropdown** or **Dynamic Dropdown** in **Control Settings** (see [Dynamic Multiselect](#dynamic-multiselect) for service-backed multi-selection).

<figure><img src="../../form-builder/images/fb-toolbox-selection-controls.webp" alt="Static Dropdown and Dynamic Dropdown in the Toolbox" width="215"><figcaption><p>Static Dropdown and Dynamic Dropdown in the Toolbox</p></figcaption></figure>

### With vs. without search

You can choose to have each one of your Static or Dynamic Dropdowns show as a regular dropdown native to the browser, or as a dropdown with search. You make that choice in the Control Settings dialog, as highlighted in the screenshot below.

<figure><img src="images/xbl-dynamic-dropdown-appearance.webp" alt="Choosing between a regular dropdown and a dropdown with search" width="554"><figcaption><p>Choosing between a regular dropdown and a dropdown with search</p></figcaption></figure>

The dropdown "with search" doesn't use the native browser dropdown, but instead uses a dropdown implemented in JavaScript that allows users to search for the choice they want to select by typing part of the label, which is typically useful when the list of choices can be pretty long, and it is thus hard for users to visually just pick one of the choices offered when the dropdown opens.

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

* **Unified native searchable popovers**: Single- and multi-selection searchable dropdowns now use Orbeon Forms' built-in accessible popover UI (removing the legacy Select2 dependency).
* **Open selection & existing-value suggestions**: Enable **Open Selection** on a searchable dropdown to allow free-text entry alongside predefined choices, and optionally check [**Suggest values from existing records**](#suggest-values-from-existing-records) in **Edit Choices** to automatically surface values entered in previous submissions (with Summary page search integration).
* **Compact Multiselect**: Enable **Multiple** selection on a searchable dropdown for a compact, closed dropdown-style multi-selection control that saves vertical space.
* **Grouped choices and dynamic choice sources**: Organize choices into one-level collapsible groups and bind selection controls directly to a dataset, repeated grid/section, or XPath expression—including on the Summary page.

<figure><img src="../images/control-searchable-combobox.webp" alt="Dropdown with Search and Open Selection" width="285"></figure>

<figure><img src="../images/control-compact-multiselect.webp" alt="Compact Multiselect control" width="285"></figure>

### Example with search

<figure><img src="images/dynamic-data-dropdown-search-country.webp" alt="Doing a search to select a country" width="446"><figcaption><p>Doing a search to select a country</p></figcaption></figure>

## Dynamic dropdowns

### Features combinations

The Venn diagram below illustrates the various ways in which the features of dynamic dropdowns can be combined:

* Areas marked with an "x" indicate combinations that are not feasible. Specifically, enabling both the service to perform the search and auto-selection simultaneously is impossible. This is because auto-selection requires knowing all possible choices beforehand, necessitating the service to return all possible options. However, when the service conducts a search, it only returns a subset of the possible choices based on the user's input.
* The remaining areas depict the six feasible combinations of features.
* Among those areas, caution is advised regarding #6, i.e., combining open selection with auto-selection. Consider a dropdown for a street number and a service that returns all known numbers on a given street. After the user selects a street, if the service only knows about one number on that street, that number will be auto-selected. If open selection is enabled, the user will be able to change the number, but the experience of having an unwanted number selected by default might be confusing. Therefore, it might be wise to be cautious about enabling both features simultaneously.

<figure><img src="images/dynamic-data-dropdown-search-combinations.webp" alt="Different combinations of features for dynamic dropdowns" width="440"><figcaption><p>Different combinations of features</p></figcaption></figure>

### Extracting choices from your service response

Your service must either return XML or JSON. (If it returns JSON the result will first be [converted to XML](../../xforms/submission-json.md), so Orbeon Forms can run XPath expressions on it.) Say your service returns a list of countries as follows, here including just the first 3 countries:

```xml
<countries>
    <country>
        <name>Afghanistan</name>
        <us-code>af</us-code>
    </country>
    <country>
        <name>Akrotiri</name>
        <us-code>ax</us-code>
    </country>
    <country>
        <name>Albania</name>
        <us-code>al</us-code>
    </country>
</countries>
```

You specify how to extract the necessary information to populate the dropdown through 3 XPath expressions, which you enter in the Control Settings dialog:

* The "Choices XPath expression" must return one item per choice in the dropdown, or in our example, per country, which is done with `/countries/country`.
* The "Label XPath expression" is relative to a given choice as returned by the first expression, and must return the label shown to users in the dropdown. In our example, this will point to the `name` element.
* The "Value XPath expression" is similar to the "Label XPath expression" but points to the value stored in the data when users make a selection.

<figure><img src="images/xbl-dynamic-dropdown-settings.webp" alt="Extracting choices with XPath in Edit Choices"><figcaption><p>Extracting choices with XPath in Edit Choices</p></figcaption></figure>

### Services performing the search

In most cases, it will be simpler to have your service return all the possible values. But in some cases, the list of all possible values could be extremely large, and returning all of them to Orbeon Forms would be prohibitively expensive, or outright impossible. In those cases you'll want the service to only return a subset of all possible choices, based on what users have typed so far. To do so:

* Make sure you've checked the "With Search" appearance.
* Select the "Yes" radio button under "Service performs search".
* Pass the value typed by users as a request parameter to your service by adding `{$fr-search-value}` as appropriate on the URL, for instance: `/fr/service/custom/orbeon/controls/countries?country-name={$fr-search-value}`.

With this, Orbeon Forms will automatically call your service repeatedly as users type in the field, this to retrieve a new list of possible choices, and update the dropdown.

<figure><img src="images/xbl-dynamic-dropdown-service-search.webp" alt="Service performing search"><figcaption><p>Service performing search</p></figcaption></figure>

### Paging

Services that implement their own search can also implement paging. This is useful for cases where the number of possible values is so large, that you don't want your service to return all the possible values even filtered down by what the user has typed so far, but instead want to return the first, say, 20 choices, and only show the following 20 after users scroll down in the dropdown past the first 20 choices. To do so:

* Set up your service as described in the previous section about [services performing search](static-dynamic-dropdown.md#services-performing-the-search).
* Add a request parameter `{$fr-search-page}` to the URL. The first time the service is called, the value will be `1`. If users scroll down in the dropdown, and reach the bottom, they will see a message informing them that more results will be loaded, and your service will be called with the parameter set to 2, and so on.
* At some point, users might reach the last page, as your service doesn't have more choices to list for the given search string. You'll want to include some information in your response as to whether the last page has been reached, and provide an XPath expression under "Is last page XPath expression" returning `true` when on the last page.

<figure><img src="images/xbl-dynamic-dropdown-service-paging.webp" alt="Service supporting paging"><figcaption><p>Service supporting paging</p></figcaption></figure>

### Open selection

[\[SINCE Orbeon Forms 2023.1\]](../../release-notes/orbeon-forms-2023.1.md)

You can mark a dynamic search dropdown as _open_ in cases where you want users to be able to enter a value that is not returned by the service. For example, you may use a service that returns all known addresses in a given city, but the service may not be aware of new developments.

In the Control Settings dialog box, open selection can be disabled (using the No radio button, which is the default), enabled (using the Yes radio button), or conditionally enabled (using the Formula radio button). When set to Yes or Formula, the Label and Value formulas must be the same; therefore, the Label formula input field is disabled and its value is automatically set to the Value formula.

<figure><img src="images/xbl-dynamic-dropdown-open.webp" alt="Open selection inside Control Settings" width="560"><figcaption><p>Open selection inside the Control Settings</p></figcaption></figure>

### Auto-select unique choice

\[SINCE [Orbeon Forms 2023.1.1](../../release-notes/orbeon-forms-2023.1.1.md), [2024.1](../../release-notes/orbeon-forms-2024.1.md)\]

In certain scenarios, the list of choices offered by the dropdown may depend on values entered by users through other controls in the form. You might encounter situations where this list includes only one item. In such cases, it may seem redundant to require users to select that single item, as it is their only choice. Therefore, you might want to enable the 'Auto-select unique choice' option, as shown below.

<figure><img src="images/xbl-dynamic-dropdown-auto-select.webp" alt="Auto-select unique choice option in Edit Choices" width="458"><figcaption><p>Option in the Edit Choices dialog</p></figcaption></figure>

### Store label

[\[SINCE Orbeon Forms 2024.1.2\]](../../release-notes/orbeon-forms-2024.1.2.md)

When using the options "With Search" and "Service performs search", the label associated with the selected value is automatically stored in an attribute in the data.

However, when the "Service performs search" option is not selected, by default the label is not stored.

The "Store label" option allows you to store the label also when the "Service performs search" option is not selected. This is useful if the service cannot run. For example, a user might be filling the form in a first environment and another user viewing it in another. If this option is not selected, the field will not be able to show a label associated with the selected value. Enabling this option allows the label to show even if the service is not running. In that case, it is useful to make the field readonly as well.

<figure><img src="images/xbl-dynamic-dropdown-store-label.webp" alt="Store label option in Edit Choices" width="458"><figcaption><p>Store label option in the Edit Choices dialog</p></figcaption></figure>

The following table summarizes the behavior of the options:

| **With Search option** | **Service performs search option** | **Store label option** | **Label stored** |
| ---------------------- | ---------------------------------- | ---------------------- | ---------------- |
| Deselected             | N/A                                | N/A                    | No               |
| Selected               | Selected                           | N/A                    | Yes              |
| Selected               | Deselected                         | Deselected             | No               |
| Selected               | Deselected                         | Selected               | Yes              |

_NOTE: In a multilingual form, only the label in the current language, as returned by the service, will be stored._

### Minimum input length

You can specify a minimum input length, in characters, before a dropdown with search starts displaying choices. This is useful if you have a large number of choices, and the subset of choices returned is unlikely to be useful if users don't type at least a few characters. This is configured by setting the following property.

[\[SINCE Orbeon Forms 2023.1\]](../../release-notes/orbeon-forms-2023.1.md)

```xml
<property 
    as="xs:integer"
    name="oxf.xforms.xbl.fr.databound-select1-search.min-input-length.*.*"
    value="2"/>
```

[\[SINCE Orbeon Forms 2023.1.1\]](../../release-notes/orbeon-forms-2023.1.1.md)

```xml
<property 
    as="xs:integer"
    name="oxf.xforms.xbl.fr.dropdown-select1-search.min-input-length.*.*"
    value="2"/>
```

## Suggest values from existing records

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

On a **Searchable Dropdown** (single or multiple selection) backed by a **Static List**, you can enable **Suggest values from existing records** so users see distinct values previously entered in saved records for that form and version alongside any predefined static choices.

When combined with **Open Selection** (*Control Settings → Allow entering a custom value*), users can pick a predefined choice, reuse a value submitted earlier, or type a brand-new value that immediately becomes available as a suggestion on future submissions—ideal for evolving lists such as vendor names, tags, project codes, or equipment models without maintaining a separate HTTP service.

### Configuring in Form Builder

1. In **Control Settings**, choose **Dropdown** with the **Searchable** style (Single or Multiple selection), and optionally set **Open Selection** to **Yes** (or a **Formula**).
2. Open **Edit Choices** (with **Static List** selected as the **Choices Source**) and check **Suggest values from existing records**:

![Suggest values from existing records option in Edit Choices](images/xbl-dropdown-suggest-existing.webp)

### Runtime behavior and indexing

* **Automatic merging and deduplication**: When the form loads, Form Runner queries the persistence layer for distinct values stored in existing records for the same application, form, and form version, merges them with the control's predefined static choices (deduplicating case-insensitively), and sorts suggestions alphabetically.
* **Automatic indexing**: Enabling **Suggest values from existing records** automatically indexes the control in the persistence layer so existing values can be retrieved efficiently—without requiring you to enable **Show on Summary page** or manually check **Index control**—and integrates cleanly with Summary page search.
* **Persistence requirement**: Requires a persistence provider that supports indexing and distinct-value queries (such as relational persistence).

## Dynamic Multiselect

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

### Overview

The Dynamic Multiselect is a **Dynamic Dropdown** configured for **Multiple** selection in **Control Settings**. As with a single-selection Dynamic Dropdown with search, the list of choices is loaded at runtime from an HTTP service you provide. Users search for a choice by typing part of its label, select it, and can then search for and select additional choices. Each selected choice shows in the field, and users can remove choices they selected previously.

### Format of the data

The values of the selected choices are stored in the data as a space-separated list, in the same way as with [Checkboxes](../../form-builder/toolbox.md#selection-controls). For instance, if users select the countries whose values are `ch`, `fr`, and `it`, the data will contain:

```xml
<countries>ch fr it</countries>
```

### Limitations

- Since values are separated by spaces, the values returned by your service must not contain spaces.
- The Dynamic Multiselect always shows with search, so there is no appearance to choose.
- Services can't perform the search, and consequently can't implement paging. Instead, your service must return all the possible choices, and the search takes place in the browser, as users type.
- The label of the selected choices isn't stored in the data, and the "Store label" option isn't available.

These restrictions come from the way the Dynamic Dropdown stores the label of the selected choice in an attribute, which doesn't lend itself to storing the labels of multiple choices.

## See also

* Live example
  * [Form Runner](https://demo.orbeon.com/demo/fr/orbeon-features/dependent-dropdowns/new?form-version=1)
  * [Form Builder](https://demo.orbeon.com/demo/fr/orbeon/builder/edit/df4e5accdd12b409495abaf541e61914c0b1d272)
