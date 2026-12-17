# Mobile support

Orbeon Forms has a number of features to help with mobile support:

- [Responsive design](responsive-design.md) (see also the [blog post](https://blog.orbeon.com/2015/08/responsive-design.html))
- [Native iPhone/iPad date and time widgets](https://blog.orbeon.com/2011/11/orbeon-forms-now-using-native.html)
- [Better numeric input on mobile](https://blog.orbeon.com/2016/01/better-numeric-input-on-mobile.html)
- [\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md) Responsive button bars on narrow viewports, mobile-friendly searchable popovers (`fr:country`, `fr:phone`, dropdowns), and built-in **Responsive** / **Desktop** / **Tablet** / **Mobile** viewport previews in both the [Form Builder Test dialog](../../form-builder/web-test.md) and the [Theme Editor](../styling/theme-editor.md#preview).

<figure><img src="../images/mobile-responsive-2026.webp" alt="Form Runner Detail page rendered on a mobile viewport" width="390"></figure>

## Previewing on mobile viewports

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

You can test how your forms and themes behave on mobile phones directly inside Orbeon Forms without switching devices or resizing your browser window. Both the [Form Builder Test](../../form-builder/web-test.md) preview and the [Theme Editor](../styling/theme-editor.md#preview) preview provide a viewport toolbar supporting:

- **Responsive** mode, which uses the full available preview area (with drag handles and custom width/height inputs in Form Builder Test).
- **Desktop**, **Tablet**, and **Mobile** device presets (such as *iPhone 18 Pro*, *Pixel 11*, *Galaxy S26*, *iPad Mini*, *iPad Air*, *Laptop*, and *Desktop*), plus zoom levels (**Fit** or 50%–125%) and portrait/landscape rotation in Form Builder Test. Device presets can be customized with the `oxf.fr.preview.devices` property.

### Form Builder Test preview

![Form Builder Test preview with a mobile phone viewport preset](../images/fr-responsive-fb-test-mobile.webp)

### Theme Editor preview

![Theme Editor preview with a mobile phone viewport preset](../images/fr-responsive-theme-preview-mobile.webp)

## Limitations

As of Orbeon Forms 2018.2, mobile support has the following limitations:

- The [Summary page](summary-page.md) and [Published Forms page](published-forms-page.md) pages are not yet responsive.
- There is no mobile application for Orbeon Forms: when using a mobile device, the user must have a connection.

## See also

- [Responsive design](responsive-design.md)
- [Testing a form in web mode](../../form-builder/web-test.md)
- [Form Runner theme editor](../styling/theme-editor.md)
