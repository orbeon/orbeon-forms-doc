# Responsive design

## Single column on narrow screens

Orbeon Forms supports [responsive design](https://en.wikipedia.org/wiki/Responsive_web_design) for forms you create with Form Builder. The main aspect of this is that when your forms are shown on a narrow screen, for instance on a mobile phone, fields are shown in a single column.

[\[SINCE Orbeon Forms 2022.1\]](../../release-notes/orbeon-forms-2022.1.md)

The Form Runner [Landing page](landing-page.md) is also responsive.

## Example

If you have a form with a section containing a grid with two columns, on a desktop or tablet your form might show as:

![Fields as shown on a desktop](../images/fr-responsive-desktop.webp)

When the same form is loaded from a mobile phone, fields will automatically be shown in one column to better fit that screen:

<figure><img src="../images/fr-responsive-mobile.webp" alt="Fields as shown on a mobile phone" width="386"></figure>

## Testing responsive layouts

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

You can preview how your forms adapt to different screen sizes directly inside Orbeon Forms without resizing your browser window or switching devices. Both the [Form Builder Test](../../form-builder/web-test.md) preview and the [Theme Editor](../styling/theme-editor.md#preview) preview include a viewport toolbar that lets you choose between:

* **Responsive** mode, which fills the available preview area so you can inspect a fully fluid layout (and drag resize handles or enter custom dimensions in Form Builder Test).
* **Desktop**, **Tablet**, and **Mobile** device presets (such as *iPhone 18 Pro*, *Pixel 11*, *Galaxy S26*, *iPad Mini*, *iPad Air*, *Laptop*, and *Desktop*), plus zoom levels (**Fit** or 50%–125%) and portrait/landscape rotation in Form Builder Test. The list of available device presets can be customized with the `oxf.fr.preview.devices` property.

### Form Builder Test preview

In Form Builder, click **Test** to open the Form Preview dialog and switch between **Responsive**, **Desktop**, **Tablet**, and **Mobile** presets (or enter custom dimensions and toggle orientation):

![Form Builder Test preview with a mobile phone viewport preset](../images/fr-responsive-fb-test-mobile.webp)

### Theme Editor preview

In the [Configuration page](../../configuration/configuration-ui.md) (**Appearance & Theme → Open theme editor**), the live Theme Preview uses the same viewport toolbar so you can verify how your theme looks on desktop, tablet, and mobile screens:

![Theme Editor preview with a mobile phone viewport preset](../images/fr-responsive-theme-preview-mobile.webp)

## Limitations

The [Summary page](summary-page.md) and [Published Forms page](published-forms-page.md) are not yet responsive.

## See also

* [Mobile support](mobile.md)
* [Testing a form in web mode](../../form-builder/web-test.md)
* [Form Runner theme editor](../styling/theme-editor.md)
* Blog post: [Responsive design](https://blog.orbeon.com/2015/08/responsive-design.html)
