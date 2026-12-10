# Form Runner CSS variables

## Overview

The styles of Form Runner and Form Builder use CSS variables, such as `--orbeon-accent-color` or `--orbeon-base-font-size`. The [theme](themes.md) in use sets their values. The `theme.less` file of each built-in theme lists them: [2026 theme](https://github.com/orbeon/orbeon-forms/blob/master/form-runner/jvm/src/main/assets/apps/fr/themes/2026/theme.less), [2025 theme](https://github.com/orbeon/orbeon-forms/blob/master/form-runner/jvm/src/main/assets/apps/fr/themes/2025/theme.less).

You can change the value of a variable:

- [\[SINCE Orbeon Forms 2026.1\]](/release-notes/orbeon-forms-2026.1.md) with properties, by defining a theme of your own, without writing a CSS file: see [Themes](themes.md);
- [\[SINCE Orbeon Forms 2026.1\]](/release-notes/orbeon-forms-2026.1.md) with the [theme editor](theme-editor.md) of the Configuration page, which writes the same properties;
- in a custom CSS file: see [Overriding CSS variables](css.md#overriding-css-variables).

## Main variables

[\[SINCE Orbeon Forms 2026.1\]](/release-notes/orbeon-forms-2026.1.md)

The built-in themes derive most of their colors, corners, and fonts from 26 main variables, listed below. The theme editor shows them first, by domain. The other variables are those of the parts of Form Runner and Form Builder, such as `label-color` or `section-title-background-color`, and the built-in themes derive most of them from the main variables. When a theme sets a main variable, the parts which derive from it follow. You can still set the variable of a part, to change that part only.

The tables give the names of the variables without their `--orbeon-` prefix, as the properties of a theme do.

In the names of the main variables, `strong` means more contrast with the page, and `muted` means less contrast with the page. This holds for text, with `base-strong-color` and `base-muted-color`, and for backgrounds, with `base-strong-background-color` and `base-muted-background-color`.

A variable marked as stable keeps its name and meaning in future versions of Orbeon Forms. Other variables can be renamed or removed in a future version.

The "Followed by" columns describe the 2026 theme with the light color scheme. With the dark color scheme, a few parts have values of their own. The 2025 theme derives fewer variables from the main variables, so that it keeps its look: for example, its navigation bar stays dark, and its sections keep square corners.

### Text

| Variable            | Use                     | Followed by                                                                                                                                                                                                               | Stable |
|---------------------|-------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------|
| `base-color`        | Color of the text       | Labels, section titles, help, buttons, menus, navigation bar, alerts, code                                                                                                                                                | Yes    |
| `base-strong-color` | Text with more contrast | Values in fields, dialog and error summary titles, hovered tabs and table of contents entries                                                                                                                             |        |
| `base-muted-color`  | Text with less contrast | Hints, read-only labels, inactive tabs, subsections of the table of contents, footers of the Landing page cards, version number, Form Builder messages; mixed with the accent color, status labels and repetition numbers |        |

### Backgrounds and surfaces

| Variable                             | Use                                   | Followed by                                                                                                                                                                               | Stable |
|--------------------------------------|---------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------|
| `page-background-color`              | Background of the page                | Alerts, form description                                                                                                                                                                  | Yes    |
| `form-background-color`              | Background of the form                | Sections, tables, tabs, table of contents, error summary                                                                                                                                  | Yes    |
| `control-background-color`           | Background of fields                  | Checkboxes and radio buttons, signature pad, outline buttons, search navigation of the navigation bar                                                                                     |        |
| `control-read-only-background-color` | Background of read-only fields        | Read-only signature pad, read-only search field                                                                                                                                           |        |
| `floating-background-color`          | Background of what floats on the page | Menus, help popovers, dialogs                                                                                                                                                             |        |
| `base-muted-background-color`        | Background with less contrast         | Stripes, repeat menus, image attachments, Form Builder form area; mixed with the accent color, default buttons, navigation bar, and bands such as section, table, dialog, and help titles |        |
| `base-strong-background-color`       | Background with more contrast         | Tab bars, keyboard keys, revision history entries, add-ons, field pills; mixed with the accent color, progress bars, hovered rows and items                                               |        |

Bands mix a little of the accent color with `base-muted-background-color`, and hovered rows and items with `base-strong-background-color`.

### Borders

| Variable               | Use                  | Followed by                                                                                    | Stable |
|------------------------|----------------------|------------------------------------------------------------------------------------------------|--------|
| `base-border-color`    | Borders and dividers | Tables, tabs, sections, alerts, menus, Landing page cards, keyboard keys                       | Yes    |
| `control-border-color` | Borders of fields    | Checkboxes and radio buttons, help popovers, hovered sections, table headers, typed signatures | Yes    |

### Accent

| Variable                | Use                      | Followed by                                                                                     | Stable |
|-------------------------|--------------------------|-------------------------------------------------------------------------------------------------|--------|
| `accent-color`          | Brand color              | Primary buttons, focus, checked boxes, selected menu items, progress bars, links, hovered links | Yes    |
| `accent-contrast-color` | Text on the accent color | Primary buttons, hovered and selected menu items, files dragged over an attachment              |        |
| `link-color`            | Color of links           | Links of the Landing page cards, selected choices, selected entry of the table of contents      | Yes    |

### Feedback

| Variable        | Use         | Followed by                                                        | Stable |
|-----------------|-------------|--------------------------------------------------------------------|--------|
| `error-color`   | Errors      | Error messages, invalid fields, error summary, error status labels | Yes    |
| `warning-color` | Warnings    | Warning messages, error summary                                    |        |
| `info-color`    | Information | Information messages, error summary                                |        |
| `success-color` | Success     | Success status labels                                              |        |

### Typography

| Variable           | Use                        | Followed by                                                  | Stable |
|--------------------|----------------------------|--------------------------------------------------------------|--------|
| `base-font-family` | Font family of the text    | Labels, hints, fields, buttons, help, alerts, section titles | Yes    |
| `base-font-size`   | Font size of the text      | Most other font sizes, which are in `em`                     | Yes    |
| `base-font-weight` | Weight of the regular text | Hints, fields, help, add buttons of repeats                  |        |

### Corners

| Variable                         | Use                    | Followed by                                                              | Stable |
|----------------------------------|------------------------|--------------------------------------------------------------------------|--------|
| `control-border-radius`          | Corners of fields      | Add-ons, field pills, tiles of the Landing page                          | Yes    |
| `button-border-radius`           | Corners of buttons     |                                                                          | Yes    |
| `body-decorations-border-radius` | Corners of boxes       | Sections, section titles, cards, alerts, status labels, badges, tooltips |        |
| `floating-border-radius`         | Corners of what floats | Menus, help popovers, dialogs, images in the lightbox                    |        |

## Order of precedence

[\[SINCE Orbeon Forms 2026.1\]](/release-notes/orbeon-forms-2026.1.md)

For a given variable, from the lowest to the highest precedence:

1. the value of the CSS file of the theme;
2. the `default` value of the [theme](themes.md) or of its bases;
3. the dark and print values of the CSS file of the theme;
4. the `dark` or `print` value of the theme or of its bases;
5. the value set by a custom CSS file.

Between the values of a theme and those of its bases, at the same step, the value of the theme wins.

The built-in themes and the CSS produced for the properties of a theme implement this order with [cascade layers](https://developer.mozilla.org/en-US/docs/Web/CSS/@layer), declared in this order: `orbeon-theme`, `orbeon-properties`, `orbeon-theme-variants`, and `orbeon-properties-variants`. [Custom CSS files](css.md#adding-your-own-css-files) are not in a layer, so they take precedence over CSS in layers.

### CSS files without layers

If the CSS file of the theme doesn't put its values in the `orbeon-theme` layer, for example a CSS file of your own made from the `theme.less` of Orbeon Forms 2025.1, Orbeon Forms writes the values of the theme outside of any layer, so that they still apply. It does the same if it can't read the CSS file, for example because another site serves it. The order above is then not guaranteed.

To get the order above, make your CSS file from the `theme.less` of a built-in theme of Orbeon Forms 2026.1, which uses the layers.

## See also

- [Themes](themes.md)
- [Theme editor](theme-editor.md)
- [CSS](css.md)
- [Automatic PDF styling and CSS](automatic-pdf.md)
- [Dark mode](/form-runner/feature/dark-mode.md)
- [Automatic PDF](/form-runner/feature/pdf-automatic.md)
