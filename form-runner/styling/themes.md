# Form Runner themes

## Availability

[\[SINCE Orbeon Forms 2026.1\]](/release-notes/orbeon-forms-2026.1.md)

## Overview

A theme gives Form Runner and Form Builder pages their look: colors, fonts, corners, and sizes. It does so with the values of [CSS variables](css-variables.md), such as `--orbeon-accent-color`.

Orbeon Forms comes with two built-in themes: `2026`, the default, and `2025`. You can also define themes of your own, which start from another theme and change some of its values. You define them:

- with the [theme editor](theme-editor.md) of the Configuration page;
- or with properties, as described on this page. The theme editor writes the same properties.

![Orbeon Forms 2026 theme in light mode](../images/detail-page-2026.webp)

![Orbeon Forms 2026 theme in dark mode](../images/detail-page-dark-2026.webp)

## Choosing a theme

The `oxf.fr.style.theme` property chooses the theme of the forms of an app, or of a single form. Its value is the name of a built-in theme, or of a theme which you define:

```xml
<property as="xs:string" name="oxf.fr.style.theme.acme.*" value="acme"/>
```

Without app and form names, the property chooses the theme of the pages which don't belong to a specific form, such as the Landing page:

```xml
<property as="xs:string" name="oxf.fr.style.theme" value="acme"/>
```

Form Builder is the `builder` form of the `orbeon` app, so `oxf.fr.style.theme.*.*` applies to it as well. For example, to keep the 2026 theme in Form Builder, while all forms use the `acme` theme:

```xml
<property as="xs:string" name="oxf.fr.style.theme.*.*"            value="acme"/>
<property as="xs:string" name="oxf.fr.style.theme.orbeon.builder" value="2026"/>
```

### Themes and property profiles

To use another theme for the forms of a [property profile](/configuration/properties/property-profiles.md), define another theme, and choose it with an `oxf.fr.style.theme` property which has this profile:

```xml
<property as="xs:string" name="oxf.fr.style.theme.*.*" profiles="internal" value="acme-internal"/>
```

## Defining a theme

### Properties of a theme

The following properties define an `acme` theme, which starts from the 2026 theme, and has its own accent color and font size:

```xml
<property as="xs:string" name="oxf.fr.style.themes.acme.base"                   value="2026"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.default.accent-color"   value="#b3003b"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.default.base-font-size" value="15px"/>
```

The properties of a theme are:

- `oxf.fr.style.themes.<theme>.base`: the theme which this theme starts from, its base. It is a built-in theme or another theme of your own.
- `oxf.fr.style.themes.<theme>.default.<name>`: the value of the variable `--orbeon-<name>`.
- `oxf.fr.style.themes.<theme>.dark.<name>`: its value for the [dark color scheme](/form-runner/feature/dark-mode.md).
- `oxf.fr.style.themes.<theme>.print.<name>`: its value for [automatic PDF files](/form-runner/feature/pdf-automatic.md).

The name of a theme is made of lowercase letters and digits, separated by hyphens, such as `acme` or `acme-sales`.

The properties of a theme don't take app and form names: you define a theme once, and the `oxf.fr.style.theme` property chooses where it applies.

After you change the properties of a theme, check the Orbeon Forms log: Orbeon Forms logs a warning for a theme or a value which it ignores. See [Themes and values which are ignored](#themes-and-values-which-are-ignored).

### Default, dark, and print values

For a color, a `default` value applies to the light color scheme only. The built-in themes have a dark value for almost all colors: to change a color with the [dark color scheme](/form-runner/feature/dark-mode.md), also set a `dark` value.

Values which aren't colors, such as corners, fonts, and sizes, apply to both color schemes.

For example, with this `acme` theme:

```xml
<property as="xs:string" name="oxf.fr.style.themes.acme.base"                          value="2026"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.default.accent-color"          value="#b3003b"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.dark.accent-color"             value="#c9285f"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.default.control-border-radius" value="4px"/>
```

- With the light color scheme, the accent color is `#b3003b`.
- With the dark color scheme, the accent color is `#c9285f`. Without the `dark` value, it would stay the dark accent color of the 2026 theme.
- With both color schemes, the corners of fields are `4px`.

The same goes for PDF files: if the base has its own print value for a variable, set a `print` value to change it. See [PDF files](#pdf-files).

### Values

A value is a CSS value, as you would write it after the name of the variable in a CSS file. It can use CSS functions, such as `calc()` or `color-mix()`, and refer to other variables, such as `var(--orbeon-accent-color)`.

A value can't use `url()` or `@import`, so that the theme works with a strict [Content-Security-Policy header](/configuration/advanced/content-security-policy.md). To show an image, such as a logo, use a [custom CSS file](css.md#adding-your-own-css-files).

Orbeon Forms doesn't check that a value fits the variable, for example that the value of a color is a color. Check the result in the browser, with both color schemes, and in a PDF file.

### Bases

A base can have a base of its own. The values of a theme take precedence over those of its bases. For example, the following `acme-sales` theme has the values of the `acme` theme, except for its own accent color:

```xml
<property as="xs:string" name="oxf.fr.style.themes.acme-sales.base"                 value="acme"/>
<property as="xs:string" name="oxf.fr.style.themes.acme-sales.default.accent-color" value="#1f6f43"/>
```

A blank value removes the value which a base gives to a variable. For example, with the following property, the `acme-sales` theme has the font size of the 2026 theme, and not the one of the `acme` theme:

```xml
<property as="xs:string" name="oxf.fr.style.themes.acme-sales.default.base-font-size" value=""/>
```

### Built-in themes and CSS files

You can't change the values of a built-in theme: Orbeon Forms ignores a property such as `oxf.fr.style.themes.2026.default.accent-color`. Instead, define a theme which starts from the built-in theme, and choose this theme.

A theme only sets values of variables. Other CSS, such as rules for a part of your forms, goes in a custom CSS file: see [Adding your own CSS files](css.md#adding-your-own-css-files).

To replace the whole CSS file of a theme, see [Using your own CSS file for a theme](#using-your-own-css-file-for-a-theme).

## PDF files

In [automatic PDF files](/form-runner/feature/pdf-automatic.md):

- a `default` value applies, unless the theme or its base has a print value for the variable;
- a `print` value applies;
- a `dark` value never applies.

For example, with these properties, the accent color is `#b3003b` with the light color scheme, and `#1b7a3a` in PDF files:

```xml
<property as="xs:string" name="oxf.fr.style.themes.acme.default.accent-color" value="#b3003b"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.print.accent-color"   value="#1b7a3a"/>
```

### Values in PDF files

PDF files support fewer forms of colors than browsers. In a `default` or a `print` value of a color, use:

- a hexadecimal color, such as `#b3003b`;
- `rgb()` or `hsl()`, such as `rgb(179, 0, 59)`;
- a color name, such as `white`, or `transparent`;
- `var()`, such as `var(--orbeon-accent-color)`;
- `color-mix()`, such as `color-mix(in oklab, var(--orbeon-accent-color) 10%, white)`.

Don't use `oklch()`, `oklab()`, relative colors such as `oklch(from …)`, `light-dark()`, or `currentColor` in `color-mix()`: the parts which use such a color don't get it in PDF files. You can use them in a `dark` value, which never applies to PDF files.

## Examples

### A brand theme and a theme for one app

The following properties define an `acme` theme for all forms. It starts from the 2026 theme, and sets an accent color for each color scheme, and a font:

```xml
<property as="xs:string" name="oxf.fr.style.themes.acme.base"                     value="2026"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.default.accent-color"     value="#b3003b"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.dark.accent-color"        value="#c9285f"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.default.base-font-family" value="'Source Sans 3', sans-serif"/>

<property as="xs:string" name="oxf.fr.style.theme.*.*"                            value="acme"/>
<property as="xs:string" name="oxf.fr.style.theme"                                value="acme"/>
```

The forms of the `sales` app use an `acme-sales` theme, which starts from the `acme` theme, and only changes the accent color:

```xml
<property as="xs:string" name="oxf.fr.style.themes.acme-sales.base"                 value="acme"/>
<property as="xs:string" name="oxf.fr.style.themes.acme-sales.default.accent-color" value="#1f6f43"/>
<property as="xs:string" name="oxf.fr.style.themes.acme-sales.dark.accent-color"    value="#2a7a4e"/>

<property as="xs:string" name="oxf.fr.style.theme.sales.*"                          value="acme-sales"/>
```

If you later change the font of the `acme` theme, the forms of the `sales` app follow.

If an accent color is light, also set `accent-contrast-color` to a dark color, so that the text of primary buttons stays readable.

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

Add `control-read-only-background-color` if read-only fields should follow. For the dark color scheme, set the same variables with `dark`.

### Change the corners

For square corners everywhere:

```xml
<property as="xs:string" name="oxf.fr.style.themes.acme.default.control-border-radius"          value="0px"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.default.button-border-radius"           value="0px"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.default.body-decorations-border-radius" value="0px"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.default.floating-border-radius"         value="0px"/>
```

### Change the font

```xml
<property as="xs:string" name="oxf.fr.style.themes.acme.default.base-font-family" value="'Source Sans 3', sans-serif"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.default.base-font-size"   value="15px"/>
```

The font must be available in the browser, for example with a `@font-face` rule in a [custom CSS file](css.md#adding-your-own-css-files).

PDF files keep the font and the size of the built-in theme: to change them, set `print` values, with a font which is available for PDF files (see [Automatic PDF styling and CSS](automatic-pdf.md)).

## Technical details

### Themes and values which are ignored

In each of the following cases, Orbeon Forms logs a warning.

Orbeon Forms ignores a theme, and uses the 2026 theme instead, if the theme:

- doesn't exist, for example because its name is misspelled;
- has values, but no `base` property;
- has a `base` property, but a name which isn't made of lowercase letters and digits, separated by single hyphens.

If the base of a theme doesn't exist or is ignored, if the bases form a loop, or if there are more than 10 themes in the chain of bases, the theme keeps its own values, but on top of the 2026 theme.

Orbeon Forms ignores a property of a theme if:

- the name of the variable isn't made of lowercase letters and digits, separated by single hyphens, and starting with a letter;
- the property has app and form names, such as `oxf.fr.style.themes.acme.default.accent-color.*.*`;
- the value has a `;`, a `{`, a `}`, a `[`, a `]`, a `\`, a `!`, or a comment outside of quotes, or a `<` anywhere;
- the value has a quote which isn't closed, or parentheses which don't match;
- the value has `url(` or `@import`, even between quotes;
- the theme is a built-in theme, or another theme with a `css-uri` property.

So `!important` isn't allowed: see [Order of precedence](css-variables.md#order-of-precedence).

If a theme sets a variable which the CSS file of the theme doesn't declare, Orbeon Forms logs a warning, but keeps the value: a custom CSS file can use it.

### Using your own CSS file for a theme

Each built-in theme has a CSS file, which sets all the variables. To use a CSS file of your own instead, for example made from the `theme.less` of a built-in theme, define two themes: one with the CSS file, and one which starts from it and sets values.

```xml
<property as="xs:string" name="oxf.fr.style.themes.acme-css.css-uri"          value="/forms/acme/assets/theme.css"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.base"                 value="acme-css"/>
<property as="xs:string" name="oxf.fr.style.themes.acme.default.accent-color" value="#b3003b"/>
```

A theme with a `css-uri` property has no base and no values. The theme editor shows it as a built-in theme, if its name is made of lowercase letters and digits, separated by hyphens.

Your CSS file should use cascade layers, as the built-in themes do: see [CSS files without layers](css-variables.md#css-files-without-layers).

## See also

- [Theme editor](theme-editor.md)
- [CSS variables](css-variables.md)
- [CSS](css.md)
- [Automatic PDF styling and CSS](automatic-pdf.md)
- [Dark mode](/form-runner/feature/dark-mode.md)
- [Property profiles](/configuration/properties/property-profiles.md)
