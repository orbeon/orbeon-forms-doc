# Date component

## What it does

The date component is designed to enter a date, without time. On the desktop, the component shows by default as a field with a linked date picker, with an option to enable the browser's native date picker as well. On mobile, the native date picker is used.

## Basic usage

You use the date component like a regular input field, for example:

```xml
<fr:date ref="birth-date">
  <xf:label>Birth Date</xf:label>
</fr:date>
```

## Datatype

`fr:date` must be bound to `xs:date`.

## Form Builder support

The Date component is directly accessible from the Form Builder toolbox.

[\[SINCE Orbeon Forms 2024.1\]](../../release-notes/orbeon-forms-2024.1.md)

You can configure the Date component settings per control in the **Control Settings** dialog (**Basic Settings** tab), or for all Date controls in a form in [**Form Settings → Control Settings → Date**](../../form-builder/form-settings.md#control-settings). Control-level settings override form-level settings, which in turn override configuration properties.

The following settings are available in the UI:

* **Use browser date picker**: choose **Use default**, **Automatically** (uses the native picker on iOS), or **Always** (always uses the browser's native date form control, including on desktop). When set to **Always**, **First day of the week** and **Date format** are disabled because the browser determines both based on the user's locale.
* **First day of the week**: choose **Use default**, **Saturday**, **Sunday**, or **Monday**.
* **Date format**: choose **Use default** or **Custom format**. When **Custom format** is selected, you can configure:
  * **Start date with**: **Month**, **Day**, or **Year**
  * **Separator**: `/`, `.`, `-`, or **Space**
  * **Pad month and day**: **No Leading zero (1)** or **Leading zero (01)**
  * **Examples**: a read-only live preview showing how sample dates are formatted with your chosen settings

<figure><img src="images/xbl-date-settings.webp" alt="Configuring the date format in Form Builder" width="554"></figure>

## Configuration

`fr:date` supports parameters, which you can set via properties, Form Builder settings, or directly on `fr:date`.

### Week start day

[\[SINCE Orbeon Forms 2022.1\]](../../release-notes/orbeon-forms-2022.1.md)

The `week-start-day` parameter allows you to specify the first day of the week:

* values: `saturday`, `sunday`, or `monday`
* default: when not specified, the start day depends on the language (for example Sunday for English, Monday for French)

This is unspecified by default:

```xml
<property 
    as="xs:string" 
    name="oxf.xforms.xbl.fr.date.week-start-day.*.*" 
    value=""/>
```

### Output format

[\[SINCE Orbeon Forms 2023.1.4\]](../../release-notes/orbeon-forms-2023.1.4.md)

The Date component adds an `output-format` parameter. This parameter can be used to override the global property at the control level, the form level, or via `properties-local.xml` with the following property:

```xml
<property
    as="xs:string"
    name="oxf.xforms.xbl.fr.date.output-format"
    value=""/>
```

The format is a "picture string". These are examples of values supported:

| Format            | Example    | Description                          |
| ----------------- | ---------- | ------------------------------------ |
| `[M]/[D]/[Y]`     | 11/5/2023  | also called "North American format"  |
| `[D]/[M]/[Y]`     | 5/11/2023  | also called "European format"        |
| `[D].[M].[Y]`     | 5.11.2023  | variation with dot separator         |
| `[D]-[M]-[Y]`     | 5-11-2023  | variation with dash separator        |
| `[D] [M] [Y]`     | 5 11 2023  | variation with space separator       |
| `[M01]/[D01]/[Y]` | 11/05/2023 | force two digits for months and days |
| `[Y]-[M01]-[D01]` | 2023-11-05 | ISO format                           |

Supported formats combine one of three component orders (`M`/`D`/`Y`, `D`/`M`/`Y`, or `Y`/`M`/`D`), a separator (`/`, `.`, `-`, or space), and optional zero-padding on month and day (`[M01]` and `[D01]`).

[\[SINCE Orbeon Forms 2025.1\]](../../release-notes/orbeon-forms-2025.1.md) When the date format uses leading zeros (`[M01]` and `[D01]`), users can also enter dates without separators (for example, `20231105` for `[Y]-[M01]-[D01]`).

As usual, the property can use an app name and form name (with possible wildcards) to specify a default value for all controls in a given app/form:

```xml
<property
    as="xs:string"
    name="oxf.xforms.xbl.fr.date.output-format.acme.*"
    value="[Y]-[M01]-[D01]"/> 
```

By default, the `output-format` parameter is not set, and the global `oxf.xforms.format.input.date` property is used for backward compatibility.

[\[SINCE Orbeon Forms 2024.1\]](../../release-notes/orbeon-forms-2024.1.md) You can also configure the date ordering, separator, and padding directly per control or per form in Form Builder's Control Settings and Form Settings dialogs; see [Form Builder support](#form-builder-support). To display a date and time adjusted to the user's browser timezone, use the [Timestamp](timestamp.md) (`fr:timestamp`) component.

### Browser date form control

On iOS, the native browser date form control is used by default, unless users enabled Request Desktop Website in Safari, in which case they will see the same behavior as they would on the desktop.

[\[SINCE Orbeon Forms 2023.1\]](../../release-notes/orbeon-forms-2023.1.md) As browser support for the native browser date form control on desktop has improved over the years, and since it is better supported by screen readers, you may want to use the native browser date form control not only on mobile but also on desktop. You can achieve this by setting the property below.

When doing so, the date format is determined by the browser based on the user's locale. Consequently, the `output-format` parameter and the properties `oxf.xforms.xbl.fr.date.output-format`, `oxf.xforms.format.input.date`, and `oxf.xforms.format.output.date` have no effect on the format of the native browser date form control.

```xml
<property 
    as="xs:string"  
    name="oxf.xforms.xbl.fr.date.native-picker.*.*"             
    value="always"/>
```

<figure><img src="../images/native-date-picker-chrome.png" alt="" width="270"><figcaption><p>Native date picker on Chrome desktop</p></figcaption></figure>

See also the [native time picker](time.md#native-time-picker).

### Today's highlight

[\[UNTIL Orbeon Forms 2024.1\]](../../release-notes/orbeon-forms-2024.1.md), today's date was not highlighted in the datepicker. [\[SINCE Orbeon Forms 2024.1\]](../../release-notes/orbeon-forms-2024.1.md), today's date is highlighted by default. You can disable this behavior by setting the following property.

```xml
<property 
    as="xs:boolean"  
    name="oxf.xforms.xbl.fr.date.today-highlight.*.*"             
    value="false"/>
```

## Output format in readonly modes

[\[SINCE Orbeon Forms 2024.1\]](../../release-notes/orbeon-forms-2024.1.md)

The Date component uses the `output-format` parameter (falling back to the global `oxf.xforms.format.input.date` property when not set) to format the date in readonly modes, including `view` and `pdf`.

This means that the `oxf.xforms.format.output.date` property is no longer used in readonly modes for Date controls.

## XForms

### Example usage

You use the date component like a regular input field, optionally setting `output-format` directly on the control:

```xml
<fr:date ref="birth-date" output-format="[D01].[M01].[Y]">
  <xf:label>Birth Date</xf:label>
</fr:date>
```

`fr:date` must be bound to a node of type `xs:date`.

## See also

* [Date and time](date-and-time.md)
* [Dropdown Date](dropdown-date.md)
* [Dates to Exclude constraint in Form Builder](../../form-builder/validation.md#dates-to-exclude-constraint)
* [Native time picker](time.md#native-time-picker)
