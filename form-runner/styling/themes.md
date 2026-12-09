# Form Runner themes

## Availability

[\[SINCE Orbeon Forms 2026.1\]](/release-notes/orbeon-forms-2026.1.md)

## Overview

A theme gives Form Runner and Form Builder pages their look: colors, fonts, corners, and sizes. It does so with the values of [CSS variables](css-variables.md), such as `--orbeon-accent-color`.

Orbeon Forms comes with two built-in themes: `2026`, the default, and `2025`. Each one has a CSS file, which sets all the variables. You can define themes of your own, which start from a built-in theme, use its CSS file, and change the values of some variables. You define them:

- with properties, as described on this page;
- or with the [theme editor](theme-editor.md) of the Configuration page, which writes the same properties.

## Choosing a theme

The `oxf.fr.style.theme` property chooses the theme of the forms of an app, or of a single form:

```xml
<property
    as="xs:string"
    name="oxf.fr.style.theme.acme.*"
    value="acme"/>
```

The value is the name of a built-in theme, `2026` or `2025`, or of a theme which you define, as described below. The default is `2026`. If no theme has this name, Orbeon Forms uses the CSS file of the `2025` theme: see [Themes which are ignored](#themes-which-are-ignored).

Without app and form names, the property chooses the theme of the pages which don't belong to a specific form, such as the Landing page:

```xml
<property
    as="xs:string"
    name="oxf.fr.style.theme"
    value="acme"/>
```

Form Builder is the `builder` form of the `orbeon` app, so `oxf.fr.style.theme.*.*` applies to it as well. For example, to keep the 2026 theme in Form Builder, while all forms use the `acme` theme:

```xml
<property
    as="xs:string"
    name="oxf.fr.style.theme.*.*"
    value="acme"/>

<property
    as="xs:string"
    name="oxf.fr.style.theme.orbeon.builder"
    value="2026"/>
```

### Themes and property profiles

To use another theme for the forms of a [property profile](/configuration/properties/property-profiles.md), define another theme, and choose it with an `oxf.fr.style.theme` property which has this profile:

```xml
<property
    as="xs:string"
    name="oxf.fr.style.theme.*.*"
    profiles="internal"
    value="acme-internal"/>
```

The theme editor shows and saves the properties of a theme without a profile. If a property of a theme has a `profiles` attribute, Orbeon Forms uses it for the forms of this profile, but the Configuration page keeps it in its custom properties, and the theme editor doesn't show it.

## Defining a theme

### Properties of a theme

The properties of a theme start with `oxf.fr.style.themes.`, followed by the name of the theme:

- `oxf.fr.style.themes.<theme>.base`: the theme which this theme starts from, its base. It is a built-in theme or another theme of your own.
- `oxf.fr.style.themes.<theme>.default.<name>`: the value of the variable `--orbeon-<name>`.
- `oxf.fr.style.themes.<theme>.dark.<name>`: its value for the [dark color scheme](/form-runner/feature/dark-mode.md).
- `oxf.fr.style.themes.<theme>.print.<name>`: its value for [automatic PDF files](/form-runner/feature/pdf-automatic.md).
- `oxf.fr.style.themes.<theme>.css-uri`: the CSS file of the theme. Only a theme without a base has it, such as a built-in theme: see [Built-in themes and CSS files](#built-in-themes-and-css-files).

For example, the following properties define an `acme` theme, which starts from the 2026 theme:

```xml
<property
    as="xs:string"
    name="oxf.fr.style.themes.acme.base"
    value="2026"/>

<property
    as="xs:string"
    name="oxf.fr.style.themes.acme.default.accent-color"
    value="#b3003b"/>

<property
    as="xs:string"
    name="oxf.fr.style.themes.acme.default.base-font-size"
    value="15px"/>
```

With the `oxf.fr.style.theme.acme.*` property of [Choosing a theme](#choosing-a-theme), the forms of the `acme` app use this theme.

The properties of a theme don't take app and form names: you define a theme once, and the `oxf.fr.style.theme` property chooses where it applies. Give all the properties of a theme the type `xs:string`.

### Names

The name of a theme with a base is made of lowercase letters and digits, separated by single hyphens, such as `acme` or `acme-sales`. Orbeon Forms ignores a theme with a base and another name.

`<name>` is the name of the CSS variable without its `--orbeon-` prefix, such as `accent-color` for `--orbeon-accent-color`. It is made of lowercase letters and digits, separated by single hyphens, and starts with a letter.

Orbeon Forms ignores a property of a theme which doesn't follow these rules, such as `oxf.fr.style.themes.acme.default.Accent` or `oxf.fr.style.themes.acme.default.accent-color.*.*`, and logs a warning which names the property.

### Default, dark, and print values

For a color, a `default` value applies to the light color scheme only. The built-in themes have a dark value for almost all colors, and this dark value takes precedence over a `default` value. To change a color with the [dark color scheme](/form-runner/feature/dark-mode.md), also set a `dark` value.

Values which aren't colors, such as corners, fonts, and sizes, apply to both color schemes: the built-in themes don't change them with the dark color scheme.

For example, with this `acme` theme:

```xml
<property
    as="xs:string"
    name="oxf.fr.style.themes.acme.base"
    value="2026"/>

<property
    as="xs:string"
    name="oxf.fr.style.themes.acme.default.accent-color"
    value="#b3003b"/>

<property
    as="xs:string"
    name="oxf.fr.style.themes.acme.dark.accent-color"
    value="#d6336c"/>

<property
    as="xs:string"
    name="oxf.fr.style.themes.acme.default.control-border-radius"
    value="4px"/>
```

- With the light color scheme, the accent color is `#b3003b`.
- With the dark color scheme, the accent color is `#d6336c`. Without the `dark` value, it would stay the dark accent color of the 2026 theme.
- With both color schemes, the corners of fields are `4px`.

The exact rule is this one: a `default` value applies wherever the variable has no dark or print value, neither in the CSS file, nor in the theme or its bases. So a `default` value doesn't replace a dark or print value: to change it, set a `dark` or a `print` value. See [Order of precedence](css-variables.md#order-of-precedence).

For example, the 2026 theme has a dark value and a print value for the background color of the page. With this theme:

```xml
<property
    as="xs:string"
    name="oxf.fr.style.themes.acme.base"
    value="2026"/>

<property
    as="xs:string"
    name="oxf.fr.style.themes.acme.default.page-background-color"
    value="#f4efe6"/>
```

- With the light color scheme, the background of the page is `#f4efe6`.
- With the dark color scheme, it keeps the dark gray of the 2026 theme.
- In PDF files, it keeps the white of the 2026 theme.

To change the background of the page with the dark color scheme too, add a `dark` value:

```xml
<property
    as="xs:string"
    name="oxf.fr.style.themes.acme.dark.page-background-color"
    value="#2b2620"/>
```

`dark` values never apply to PDF files: see [PDF files](#pdf-files).

### Values

A value is a CSS value, as you would write it after the name of the variable in a CSS file. It can use CSS functions, such as `var()`, `calc()`, or `color-mix()`, and refer to other variables, such as `var(--orbeon-accent-color)`. A value can be written on several lines.

Orbeon Forms writes the values as they are in a stylesheet. So it ignores a value which could end the declaration, the rule, or the stylesheet, and logs a warning which names the property. For example, it ignores a value which has:

- outside of quotes, a `;`, a `{`, a `}`, a `[`, a `]`, a `\`, a `!`, or the start of a comment;
- a `<`, anywhere;
- a quote which isn't closed, or parentheses which don't match.

So `!important` isn't allowed: the values of a theme follow the [order of precedence](css-variables.md#order-of-precedence).

Orbeon Forms doesn't check that a value fits the variable, for example that the value of a color is a color. Check the result in the browser, with both color schemes, and in a PDF file. The PDF renderer reads fewer forms of values than browsers: see [Values in PDF files](#values-in-pdf-files).

If a theme sets a variable which its CSS file doesn't declare, for example because of a typo, Orbeon Forms logs a warning. A custom CSS file can use such a variable.

### Bases

A base can have a base of its own. The values of a theme take precedence over those of its bases:

```xml
<property
    as="xs:string"
    name="oxf.fr.style.themes.acme-sales.base"
    value="acme"/>

<property
    as="xs:string"
    name="oxf.fr.style.themes.acme-sales.default.accent-color"
    value="#1f6f43"/>
```

The `acme-sales` theme has the values of the `acme` theme, except for its own accent color.

A blank value removes the value of the same kind, `default`, `dark`, or `print`, which a base gives to the variable, so that the variable keeps the value of the CSS file. For example, with the following property, the `acme-sales` theme keeps the font size of the 2026 theme:

```xml
<property
    as="xs:string"
    name="oxf.fr.style.themes.acme-sales.default.base-font-size"
    value=""/>
```

The chain of bases ends with a theme which has a CSS file, such as a built-in theme. It has at most 10 themes, the theme with the CSS file included. If following the bases would come back to a theme already met, or go beyond 10 themes, Orbeon Forms stops there, and logs a warning. The theme then keeps the values of the themes met so far, but it uses the CSS file of the `2025` theme.

### Built-in themes and CSS files

A theme of your own uses the CSS file of the theme at the end of its chain of bases. Orbeon Forms sets the `css-uri` property of the built-in themes.

A theme with a `css-uri` property has no base and no values. **A value given to a built-in theme has no effect.** For example, Orbeon Forms ignores `oxf.fr.style.themes.2026.default.accent-color`, and logs a warning: the pages which use the `2026` theme keep its CSS file and its values. The same holds for a `base` property given to a theme with a CSS file. To change a built-in theme, define a theme which starts from it, and choose this theme.

To use a CSS file of your own, for example made from the `theme.less` of a built-in theme, define two themes: one with the CSS file, and one which starts from it and sets values.

```xml
<property
    as="xs:string"
    name="oxf.fr.style.themes.acme-css.css-uri"
    value="/forms/acme/assets/theme.css"/>

<property
    as="xs:string"
    name="oxf.fr.style.themes.acme.base"
    value="acme-css"/>

<property
    as="xs:string"
    name="oxf.fr.style.themes.acme.default.accent-color"
    value="#b3003b"/>
```

Give a theme with a CSS file a name which follows the rules of [Names](#names): the theme editor only lists such themes, and shows them as built-in themes. Such a CSS file should put its values in cascade layers, as the built-in themes do: see [CSS files without layers](css-variables.md#css-files-without-layers).

A theme only sets values of variables. Other CSS, such as rules for a part of your forms, goes in a custom CSS file, which the `oxf.fr.css.custom.uri` property loads: see [Adding your own CSS files](css.md#adding-your-own-css-files).

### Themes which are ignored

A theme has either a `css-uri` property, or a `base` property and, if needed, values. Orbeon Forms ignores a theme which has:

- values, but no `base` property;
- neither a `css-uri` nor a `base` property, for example because its name is misspelled;
- a `base` property, but a name which doesn't follow the rules of [Names](#names).

Orbeon Forms then logs a warning which names the theme and the reason, and uses the CSS file of the `2025` theme, without the values of the ignored theme.

A theme which starts from an ignored theme keeps its own values, but it also uses the CSS file of the `2025` theme, and Orbeon Forms logs a warning. The same goes for a theme whose `base` property isn't a valid theme name, such as `Acme`.

So a mistake in the properties of a theme, such as a misspelled name, gives the look of the `2025` theme to the pages which use it. After you change the properties of a theme, check the log for warnings.

## PDF files

In [automatic PDF files](/form-runner/feature/pdf-automatic.md):

- a `default` value applies, unless the theme has a print value for the variable;
- a `print` value applies;
- a `dark` value never applies.

This way, you can change the look of your forms on screen without changing their PDF files, for the variables which the theme sets for PDF files.

With the 2026 theme, the colors which the theme derives from the [main variables](css-variables.md#main-variables) follow them in PDF files too, unless the theme sets a value of its own for PDF files. For example, links follow `accent-color`.

For PDF files, the 2026 theme sets its own values for:

- `base-color`, which is black;
- `page-background-color`, `form-background-color`, and `control-read-only-background-color`, which are white;
- `base-border-color` and `control-border-color`;
- `base-font-family` and `base-font-size`;
- parts such as section titles, the navigation bar, the table of contents, and alerts.

As described in [Default, dark, and print values](#default-dark-and-print-values), a `default` value doesn't change these values: to change them in PDF files, set a `print` value.

The 2026 theme has no value of its own for `accent-color` in PDF files, so a `default` value applies to PDF files too. To use another accent color in PDF files, set a `print` value:

```xml
<property as="xs:string" name="oxf.fr.style.themes.acme.default.accent-color" value="#b3003b"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.print.accent-color"   value="#1b7a3a"/>
```

With these properties, the accent color is `#b3003b` with the light color scheme, and `#1b7a3a` in PDF files.

The 2025 theme derives fewer parts from the main variables, in PDF files as on screen. In the 2025 theme, labels, hints, fields, buttons, help, and section titles keep the screen font of the theme in PDF files, whatever the value of `base-font-family`.

### Values in PDF files

The PDF renderer reads fewer forms of colors than browsers. In a `default` or a `print` value of a color, use:

- a hexadecimal color, such as `#b3003b`;
- `rgb()` or `hsl()`, such as `rgb(179, 0, 59)`;
- a color name, such as `white`, or `transparent`;
- `var()`, such as `var(--orbeon-accent-color)`;
- `color-mix()`, such as `color-mix(in oklab, var(--orbeon-accent-color) 10%, white)`.

The PDF renderer doesn't read:

- `oklch()` and `oklab()` colors, such as `oklch(54% 0.17 262)`;
- relative colors, such as `oklch(from var(--orbeon-accent-color) l c h)`;
- `light-dark()`;
- `currentColor` in `color-mix()`.

If the PDF renderer doesn't read a color, the parts which use it, directly or through other variables, don't get this color in PDF files. For example, with an `oklch()` value for `accent-color`, links and tinted bands don't follow the accent color in PDF files. In a `dark` value, which never applies to PDF files, you can use all the forms of colors which browsers read.

## Examples

### A brand theme and a theme for one app

The following properties define an `acme` theme for all forms. It starts from the 2026 theme, and sets an accent color, with another accent color for the dark color scheme, and a font:

```xml
<property as="xs:string" name="oxf.fr.style.themes.acme.base"                     value="2026"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.default.accent-color"     value="#b3003b"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.dark.accent-color"        value="#ff7aa8"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.default.base-font-family" value="'Source Sans 3', sans-serif"/>

<property as="xs:string" name="oxf.fr.style.theme.*.*"                            value="acme"/>
<property as="xs:string" name="oxf.fr.style.theme"                                value="acme"/>
```

The forms of the `sales` app use an `acme-sales` theme, which starts from the `acme` theme, and only changes the accent color, in both color schemes:

```xml
<property as="xs:string" name="oxf.fr.style.themes.acme-sales.base"                 value="acme"/>
<property as="xs:string" name="oxf.fr.style.themes.acme-sales.default.accent-color" value="#1f6f43"/>
<property as="xs:string" name="oxf.fr.style.themes.acme-sales.dark.accent-color"    value="#5cc28a"/>

<property as="xs:string" name="oxf.fr.style.theme.sales.*"                          value="acme-sales"/>
```

The forms of the `sales` app get the font of the `acme` theme, and their own accent color. If you later change the font of the `acme` theme, they follow.

### Change the accent color

```xml
<property as="xs:string" name="oxf.fr.style.themes.acme.default.accent-color" value="#2f3e8b"/>
```

If the new accent color is light, also set `accent-contrast-color` to a dark color, so that the text of primary buttons stays readable. The 2026 theme has dark values for both variables: for the dark color scheme, set `dark` values as well.

The 2026 theme also derives links, and the tint of bands and hovers, from the accent color. In PDF files, links follow it.

### Change the neutral colors

To give the grays a warmer or cooler tone, set the text, background, and border variables together:

```xml
<property as="xs:string" name="oxf.fr.style.themes.acme.default.base-color"                   value="#33302b"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.default.base-strong-color"            value="#0f0d0a"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.default.base-muted-color"             value="#6e6a63"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.default.page-background-color"        value="#fdfbf7"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.default.base-muted-background-color"  value="#f6f3ee"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.default.base-strong-background-color" value="#ece8e1"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.default.base-border-color"            value="#dedad2"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.default.control-border-color"         value="#c6c1b8"/>
```

Add `control-read-only-background-color` if read-only fields should follow. These properties don't change the dark color scheme: set the same variables with `dark` for it. In PDF files, the variables for which the 2026 theme has a value of its own, such as `base-color` and `page-background-color`, keep that value: see [PDF files](#pdf-files).

### Change the corners

For square corners everywhere:

```xml
<property as="xs:string" name="oxf.fr.style.themes.acme.default.control-border-radius"          value="0px"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.default.button-border-radius"           value="0px"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.default.body-decorations-border-radius" value="0px"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.default.floating-border-radius"         value="0px"/>
```

Write `0px` and not `0`: some styles use these variables in `calc()`, which needs a unit.

Some parts keep corners of their own, such as the help icon, which stays round.

### Change the font

```xml
<property as="xs:string" name="oxf.fr.style.themes.acme.default.base-font-family" value="'Source Sans 3', sans-serif"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.default.base-font-size"   value="15px"/>
```

The font must be available in the browser, for example with a `@font-face` rule in a [custom CSS file](css.md#adding-your-own-css-files). PDF files use the font family and size which the theme sets for them: to change them, set `print` values of `base-font-family` and `base-font-size`, with a font which the PDF renderer can use (see [Automatic PDF styling and CSS](automatic-pdf.md)).

## See also

- [Theme editor](theme-editor.md)
- [CSS variables](css-variables.md)
- [CSS](css.md)
- [Automatic PDF styling and CSS](automatic-pdf.md)
- [Dark mode](/form-runner/feature/dark-mode.md)
- [Property profiles](/configuration/properties/property-profiles.md)
