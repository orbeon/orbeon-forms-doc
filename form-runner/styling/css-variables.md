# Form Runner CSS variables

## Overview

The styles of Form Runner and Form Builder use CSS variables, such as `--orbeon-accent-color` or `--orbeon-base-font-size`. The [theme](themes.md) in use sets their values. The `theme.less` file of each built-in theme lists them: [2026 theme](https://github.com/orbeon/orbeon-forms/blob/master/form-runner/jvm/src/main/assets/apps/fr/themes/2026/theme.less), [2025 theme](https://github.com/orbeon/orbeon-forms/blob/master/form-runner/jvm/src/main/assets/apps/fr/themes/2025/theme.less).

You can change the value of a variable:

- [\[SINCE Orbeon Forms 2026.1\]](/release-notes/orbeon-forms-2026.1.md) with properties, by defining a theme of your own, without writing a CSS file: see [Themes](themes.md);
- [\[SINCE Orbeon Forms 2026.1\]](/release-notes/orbeon-forms-2026.1.md) with the [theme editor](theme-editor.md) of the Configuration page, which writes the same properties;
- in a custom CSS file: see [Overriding CSS variables](css.md#overriding-css-variables).

## Main variables

[\[SINCE Orbeon Forms 2026.1\]](/release-notes/orbeon-forms-2026.1.md)

The built-in themes derive most of their colors, corners, and fonts from the main variables listed below. When you change a main variable, the parts which derive from it follow. The other variables are those of these parts, such as `label-color` or `section-title-background-color`: set them to change one part only.

The tables give the names of the variables without their `--orbeon-` prefix, as the properties of a theme do. In these names, `strong` means more contrast with the page, and `muted` means less contrast with the page.

We try to keep the names and meanings of the main variables, such as `accent-color`, `base-color`, `base-font-family`, and `base-font-size`, in future versions of Orbeon Forms. Other variables are more likely to be renamed or removed.

The examples are those of the 2026 theme with the light color scheme. The 2025 theme derives fewer variables from the main variables: for example, its navigation bar stays dark, and its sections keep square corners.

### Text

| Variable            | Use                     | Followed by, for example                               |
|---------------------|-------------------------|--------------------------------------------------------|
| `base-color`        | Color of the text       | Labels, section titles, buttons, menus, navigation bar |
| `base-strong-color` | Text with more contrast | Values in fields, dialog titles                        |
| `base-muted-color`  | Text with less contrast | Hints, read-only labels, inactive tabs                 |

### Backgrounds and surfaces

| Variable                             | Use                                   | Followed by, for example                                                  |
|--------------------------------------|---------------------------------------|---------------------------------------------------------------------------|
| `page-background-color`              | Background of the page                | Alerts, form description                                                  |
| `form-background-color`              | Background of the form                | Sections, tables, tabs, table of contents                                 |
| `control-background-color`           | Background of fields                  | Checkboxes and radio buttons, outline buttons                             |
| `control-read-only-background-color` | Background of read-only fields        | Read-only signature pad                                                   |
| `floating-background-color`          | Background of what floats on the page | Menus, help popovers, dialogs                                             |
| `base-muted-background-color`        | Background with less contrast         | Navigation bar, section and dialog titles, table headers, default buttons |
| `base-strong-background-color`       | Background with more contrast         | Tab bars, add-ons, hovered rows and items                                 |

The navigation bar, the titles of sections and dialogs, the default buttons, and the hovered rows and items also have a tint of the accent color.

### Borders

| Variable               | Use                  | Followed by, for example                                   |
|------------------------|----------------------|------------------------------------------------------------|
| `base-border-color`    | Borders and dividers | Tables, tabs, sections, alerts, menus                      |
| `control-border-color` | Borders of fields    | Checkboxes and radio buttons, help popovers, table headers |

### Accent

| Variable                | Use                      | Followed by, for example                                    |
|-------------------------|--------------------------|-------------------------------------------------------------|
| `accent-color`          | Brand color              | Primary buttons, focus, checked boxes, progress bars, links |
| `accent-contrast-color` | Text on the accent color | Primary buttons, selected menu items                        |
| `link-color`            | Color of links           | Selected choices, selected entry of the table of contents   |

### Feedback

| Variable        | Use         | Followed by, for example                      |
|-----------------|-------------|-----------------------------------------------|
| `error-color`   | Errors      | Error messages, invalid fields, error summary |
| `warning-color` | Warnings    | Warning messages, error summary               |
| `info-color`    | Information | Information messages, error summary           |
| `success-color` | Success     | Success status labels                         |

### Typography

| Variable           | Use                        | Followed by, for example                             |
|--------------------|----------------------------|------------------------------------------------------|
| `base-font-family` | Font family of the text    | Labels, hints, fields, buttons, help, section titles |
| `base-font-size`   | Font size of the text      | Most other font sizes                                |
| `base-font-weight` | Weight of the regular text | Hints, fields, help                                  |

### Corners

| Variable                         | Use                    | Followed by, for example                  |
|----------------------------------|------------------------|-------------------------------------------|
| `control-border-radius`          | Corners of fields      | Add-ons, tiles of the Landing page        |
| `button-border-radius`           | Corners of buttons     |                                           |
| `body-decorations-border-radius` | Corners of boxes       | Sections, cards, alerts, badges, tooltips |
| `floating-border-radius`         | Corners of what floats | Menus, help popovers, dialogs             |

## Order of precedence

[\[SINCE Orbeon Forms 2026.1\]](/release-notes/orbeon-forms-2026.1.md)

For a given variable, from the lowest to the highest precedence:

1. the value of the CSS file of the theme;
2. the `default` value of the [theme](themes.md) or of its bases;
3. the dark and print values of the CSS file of the theme;
4. the `dark` or `print` value of the theme or of its bases;
5. the value set by a custom CSS file.

Between the values of a theme and those of its bases, at the same step, the value of the theme wins.

### CSS files without layers

The built-in themes and the CSS produced for the properties of a theme implement this order with [cascade layers](https://developer.mozilla.org/en-US/docs/Web/CSS/@layer), declared in this order: `orbeon-theme`, `orbeon-properties`, `orbeon-theme-variants`, and `orbeon-properties-variants`. [Custom CSS files](css.md#adding-your-own-css-files) are not in a layer, so they take precedence over CSS in layers.

If the CSS file of the theme doesn't put its values in the `orbeon-theme` layer, for example a CSS file of your own made from the `theme.less` of [Orbeon Forms 2025.1](../../release-notes/orbeon-forms-2025.1.md), Orbeon Forms writes the values of the theme outside of any layer, so that they still apply. It does the same if it can't read the CSS file, for example because another site serves it. The order above is then not guaranteed.

To get the order above, make your CSS file from the `theme.less` of a built-in theme of [Orbeon Forms 2026.1](../../release-notes/orbeon-forms-2026.1.md), which uses the layers.

## See also

- [Themes](themes.md)
- [Theme editor](theme-editor.md)
- [CSS](css.md)
- [Automatic PDF styling and CSS](automatic-pdf.md)
- [Dark mode](/form-runner/feature/dark-mode.md)
- [Automatic PDF](/form-runner/feature/pdf-automatic.md)
