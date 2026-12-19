# Open selection component

## Availability

\[SINCE Orbeon Forms 2016.1]

## What it does

The `fr:open-select1` component presents:

* a list of choices predefined by the form author (as radio buttons by default, or as a dropdown menu with `appearance="minimal"`)
* and a custom choice ("Other") which the user has the option to specify instead

<figure><img src="../images/control-open-select1.webp" alt="Open selection component" width="420"></figure>

## Usage

You use `fr:open-select1` like a regular `xf:select1` control:

```markup
<fr:open-select1 id="flavor" bind="flavor-bind">
    <xf:label>Make your selection</xf:label>
    <xf:item>
        <xf:label>Chocolate</xf:label>
        <xf:value>chocolate</xf:value>
    </xf:item>
    <xf:item>
        <xf:label>Vanilla</xf:label>
        <xf:value>vanilla</xf:value>
    </xf:item>
    <xf:item>
        <xf:label>Strawberry</xf:label>
        <xf:value>strawberry</xf:value>
    </xf:item>
</fr:open-select1>
```

## Advanced usage

`fr:open-select1` supports the following attributes:

* `appearance`
  * `full`: shows radio buttons (the default)
  * `full xxf:horizontal`: [\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md) shows radio buttons in a horizontal layout (see [Horizontal layout for selection controls](../../form-builder/control-settings.md#horizontal-layout-for-selection-controls))
  * `minimal`: shows a dropdown menu

This is the control with the `minimal` appearance:

<figure><img src="../images/control-open-select1-minimal-please-select.webp" alt="Open selection component with minimal appearance in its default Please select state" width="281"><figcaption><p>Default state with no selection</p></figcaption></figure>

<figure><img src="../images/control-open-select1-minimal.webp" alt="Open selection component with minimal appearance and Other selected" width="285"><figcaption><p>With "Other" selected</p></figcaption></figure>

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

With `appearance="minimal"` (Dropdown with "Other"):

* When the bound value is empty, the dropdown defaults to "Please select:" (omitted if the itemset already includes an item with an empty value) at full width, with the text field hidden.
* When the user selects "Other", the text field appears next to the dropdown and receives focus. If a predefined choice was previously selected, the bound value is cleared.
* Clearing the text field, leaving the control while "Other" is selected with an empty value, or clearing the bound value externally returns the dropdown to "Please select:" at full width and hides the text field.
* Minimal label appearance is supported (showing the label in the first dropdown item, like other dropdown controls).

With `appearance="full"` (Radio Buttons with "Other"), the text field remains visible as before.

## Data format

The predefined radio buttons have a _label_ and a _value_, and, like all radio buttons, store their _value_ into the data.

The text of the custom choice entered by the user is saved directly into the data.

## Checkboxes with "Other" (`fr:open-select`)

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

For multiple-choice questions where users may select several predefined choices **and** enter a custom "Other" value, use the **Checkboxes with "Other"** control (`fr:open-select`, also supporting horizontal layout via `appearance="full xxf:horizontal"`).

<figure><img src="../images/control-checkboxes-with-other.webp" alt="Checkboxes with Other component" width="424"></figure>

```xml
<fr:open-select ref="flavors">
    <xf:label>Preferred Flavors</xf:label>
    <xf:item><xf:label>Chocolate</xf:label><xf:value>chocolate</xf:value></xf:item>
    <xf:item><xf:label>Vanilla</xf:label><xf:value>vanilla</xf:value></xf:item>
</fr:open-select>
```
