# Form Runner theme editor

## Availability

[\[SINCE Orbeon Forms 2026.1\]](/release-notes/orbeon-forms-2026.1.md)

## Overview

The theme editor creates and changes [themes](themes.md), and shows the result in a preview. It is part of the Configuration page.

The theme editor writes the same `oxf.fr.style.themes.<theme>.*` properties as those described in [Themes](themes.md): a theme starts from another theme, its base, and changes the values of some [CSS variables](css-variables.md). Nothing is saved until you save the Configuration page.

![The theme editor, with a theme which changes the accent color](../images/theme-editor.webp)

## Opening the theme editor

1. Open the Configuration page (`/fr/orbeon/configuration/new`).
2. Go to the **Appearance & Theme** category.
3. In the **Theme & Layout** group, click **Open theme editor**.

The theme editor opens over the page. It shows the theme which you edited last, if it still exists. Otherwise, it shows the theme in effect for the scope which the page shows, such as **Global Settings**. When you choose another scope, or another theme for the scope, the theme editor shows the theme in effect for that scope.

The `oxf.fr.configuration.theme-editor.enable` property enables the theme editor. It is `true` by default. When it is `false`, the Configuration page has no **Open theme editor** button, and it shows the properties of the themes as custom properties.

![The Theme & Layout group of the Configuration page](../images/theme-editor-open.webp)

## Choosing the theme to edit

The **Theme to edit** list has the built-in themes, marked as "built-in", and the themes of the Configuration page.

A built-in theme can't be changed: its values are read-only. To change them, create a new theme which starts from it. See also [Built-in themes and CSS files](themes.md#built-in-themes-and-css-files).

A theme in effect for the scope shown, which the Configuration page doesn't define, for example a theme defined in `properties-local.xml`, is shown too, but its values can't be changed in the theme editor.

## Creating and managing themes

- **New theme** creates a theme which starts from the theme shown. The theme editor asks for a name, and proposes one, such as `theme-1`.
- **Actions** › **Duplicate** creates a copy of the theme shown, with the same base and the same values. The proposed name ends with `-copy`. The copy of a built-in theme, or of a theme which the page doesn't define, starts from it.
- **Actions** › **Rename** gives the theme a new name. The scopes of the page which use the theme, and the themes which start from it, use the new name.
- **Actions** › **Delete** removes the theme, once you confirm. A theme which is used can't be deleted: the theme editor then lists the scopes which use it, and the themes which start from it.

The name of a theme is made of lowercase letters and digits, separated by hyphens, such as `acme-sales`. Two themes can't have the same name.

Rename and Delete are only available for the themes of the page.

## Starts from

**Starts from** is the base of the theme: the theme whose values it starts from. It lists the built-in themes and the themes of the page, except the themes which start from the theme shown. If the base has a base of its own, the rest of the chain is shown next to the list.

A theme of your own must start from a theme. If its base doesn't exist, the theme editor says so: choose another base.

## Main variables

The theme editor shows the [main variables](css-variables.md#main-variables) first, by domain: **Text**, **Backgrounds and surfaces**, **Borders**, **Accent**, **Feedback**, **Typography**, and **Corners**.

Each line shows the value in effect, and a field to change it:

- A color has a swatch, which opens a palette: the other colors of the theme, a palette of colors, and a custom color. If you pick another color of the theme, the variable follows it. For example, **Links** shows "Follows Accent" while the links follow the accent color.
- A size or a corner has a number, in the unit of the value, such as `px`. A corner which rounds the ends fully, as the buttons of the 2026 theme, shows **Pill**: click it to see the number. The number has no maximum: check the preview, as a very large or a very small text size makes the forms hard to read.
- The font and the weight of the text have a list. **Other…** lets you type any value.

When you change a value, the theme gets its own value for this variable, and the preview shows it at once. To go back to the inherited value, click the arrow button next to the field (**Back to the inherited value**), or empty the field.

Hover the name of a line to see the name of the variable, where its value comes from (this theme, a base, or the CSS file), and how many variables follow it.

A value which isn't a valid CSS value isn't kept: the line says so, and the field shows the value in effect again. See [Values](themes.md#values).

The theme editor only warns about a value which is valid, but which doesn't give a color:

- When your browser can't read the value as a color, such as `notacolor`, the line says so, and a red line crosses the swatch. The value is kept, and saved with the page: another browser might read it, for example if it is a recent form of color. Check the preview: where the browser can't read the value, the element loses its color.
- When PDF files don't show the color, the line says so too. See [Values in PDF files](themes.md#values-in-pdf-files).

## Light and dark values

The **Light** and **Dark** buttons choose the color scheme of the preview, and the values which you change:

- In light mode, you change the light colors, the `default` values. A color which has its own dark value keeps it in dark mode: to change it, switch to dark mode.
- In dark mode, you change only the dark colors, the `dark` values. A color without a dark value uses its light value.

In the main variables, values which aren't colors, such as sizes, fonts, and corners, are the same in both modes. In **All variables**, dark mode changes the dark value of any variable.

See [Default, dark, and print values](themes.md#default-dark-and-print-values).

![The theme editor in dark mode, with a dark value of the accent color](../images/theme-editor-dark.webp)

## All variables

**All variables** lists every variable of the CSS file of the theme, by family, such as **Buttons**, **Sections**, or **Navigation bar**. Open **All variables**, then a family, to see its variables. Each family shows its number of variables, and how many of them this theme changes. **All variables** shows how many variables this theme changes in all.

- **Search a variable** shows the variables whose name has the text you type, in all families. If many variables match, only the first ones are shown: refine the search.
- **Show only the variables this theme changes** hides the others.

For each variable, the theme editor shows the value without this theme, and the base it comes from. A tag says which other variable it follows, if any. The **+** button (**Give this theme its own value**) gives the theme a value of its own, which starts from the value in effect: then change it. The arrow button next to a value of the theme removes it.

To add a variable which the CSS file doesn't declare, for example a variable of your own custom CSS file, type its full name without `--orbeon-` in the search field, and click **Add**. The theme editor marks such a variable as "not in the CSS file".

The theme editor doesn't create values for PDF files. A theme which has `print` values, set with properties, shows them in light mode, marked as "PDF only", and you can change or remove them.

![All variables, with a search and a value of the theme](../images/theme-editor-all-variables.webp)

## Preview

The preview shows a sample form with the theme, in the color scheme chosen with **Light** and **Dark**. The preview toolbar sets:

- the device: **Responsive**, which uses the space available, **Desktop**, **Tablet**, or **Mobile**, and a list of devices, which the `oxf.fr.preview.devices` property defines;
- the zoom: **Fit**, or 50% to 125%. The zoom applies to a device: it is not available with **Responsive**.

The browser remembers these choices, and the color scheme.

## Apply, Cancel, and Save

- **Apply** closes the theme editor and keeps the changes in the Configuration page.
- **Cancel** closes the theme editor and puts back the themes as they were when you opened it. If you changed something, the theme editor asks you to confirm first. The Escape key does the same as **Cancel**, except while you type a value: it then cancels what you typed.

Nothing is saved until you save the Configuration page. The Configuration page can't be saved while a theme has a value which isn't valid.

## Choosing the theme of a scope

The theme editor doesn't choose where a theme applies: the Configuration page does. In the **Theme & Layout** group:

- **Theme (Per Form)** chooses the theme of the forms, the `oxf.fr.style.theme.<app>.<form>` property. In **Global Settings**, it applies to all forms. To use another theme for an app, a form, or a [property profile](/configuration/properties/property-profiles.md), click **Add** next to **Scopes** to add an override scope, and choose the theme there.
- **Global Theme** chooses the theme of the Landing, Forms, and Admin pages, the `oxf.fr.style.theme` property. It is only in **Global Settings**.

Both lists have the built-in themes and the themes of the theme editor. See [Choosing a theme](themes.md#choosing-a-theme).

## Limitations

- The theme editor only shows and saves the properties of a theme without a profile. A property of a theme with a `profiles` attribute stays in the custom properties of the Configuration page. To use another theme for the forms of a profile, create another theme, and choose it in an override scope with this profile.
- Values given to a built-in theme, for example in the custom properties, have no effect. The theme editor doesn't show them: create a theme which starts from the built-in theme instead.

## See also

- [Themes](themes.md)
- [CSS variables](css-variables.md)
- [Dark mode](/form-runner/feature/dark-mode.md)
- [Property profiles](/configuration/properties/property-profiles.md)
