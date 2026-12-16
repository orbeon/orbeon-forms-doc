# Testing a form in web mode

## How to test a form

The Buttons bar includes a "Test" menu button. Clicking on it opens an overlay with a preview of your form:

![Form Preview overlay with responsive device presets](images/fb-web-test-responsive.webp)

### Responsive and device preview

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

The Form Preview dialog includes a responsive preview toolbar so you can test your form across **Responsive**, **Desktop**, **Tablet**, and **Mobile** viewports (plus configurable device presets via the `oxf.fr.preview.devices` property) and zoom levels, directly inside Form Builder.

Configured Form Runner Detail page buttons are also shown in the preview (with unsafe side-effect processes suppressed), and you can press `Esc` to close the Test dialog.

Here, many of your form's functions are available, including:

* entering data into fields
* running formulas
* showing the Wizard if it is configured
* running actions and services

You can also [test PDF production](pdf-test.md) from this overlay, using the "Test PDF" button.

The following is not available:

* reading data from the database
* saving data
* submitting data
* switching to the View mode and other page navigation

Using the "Close" button takes you back to Form Builder.

At the bottom, you have the [Formulas console](formulas-console.md), which shows automatically in case of errors with formulas.

## See also

* [Testing PDF production](pdf-test.md)
* [Testing in offline mode](offline-test.md)
* [The `open-rendered-format()` action](../form-runner/advanced/buttons-and-processes/actions-form-runner.md#open-rendered-format)
