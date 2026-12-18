# Form Builder buttons bar

## Introduction

The buttons bar sits at the bottom of the Form Builder screen.

![The buttons bar](images/fb-buttons-bar.webp)

By default, the bar includes the following buttons:

* **"Home"**:
  * Go back to the Form Runner Landing page.
  * If the current form is not saved, you will be prompted to save it.
* **"Summary"**:
  * Go back to the [Form Builder Summary page](summary-page.md).
  * If the current form is not saved, you will be prompted to save it.
* **"New"**:
  * Close the current form and create a new one.
  * If the current form is not saved, you will be prompted to save it.
* **"Export buttons"**:
  * Excel Export: export the form in Excel format
    * This is an Orbeon Forms PE feature.
  * XML Export: export the form in "XML with metadata" format
    * This is an Orbeon Forms PE feature.
  * XHTML Export
    * [\[SINCE Orbeon Forms 2023.1\]](../release-notes/orbeon-forms-2023.1.md)
    * Export the form definition in XHTML+XForms format (the Orbeon Forms form definition format).
    * This produces a file with the same content shown by the ["Edit Source" dialog](edit-source.md).
* **"Test functions"**:
  * [Test](web-test.md): open the form in test mode
  * [Test PDF](pdf-test.md): open the "Test PDF" dialog for testing PDF output
    * This is an Orbeon Forms PE feature.
  * [Test Offline](offline-test.md): open the form in test mode, but using the "offline" (JavaScript) runtime (experimental)
    * This is an Orbeon Forms PE feature.
  * [Formula Inspector](formulas-inspector.md): observe formulas and their dependencies (experimental)
* **"Publish"**:
  * Open the ["Publish" dialog](publishing.md) to publish the form definition
  * This will automatically save the form definition if you complete publishing in the dialog.
* **"Save"**:
  * Save, but don't publish, the in-progress form definition

The buttons are configurable with the `oxf.fr.detail.buttons.orbeon.builder` property. The default value is, for [Orbeon Forms 2023.1 PE](../release-notes/orbeon-forms-2023.1.md):

```xml
<property as="xs:string" name="oxf.fr.detail.buttons.orbeon.builder">
    home
    summary
    new
    form-definition-xhtml-export|excel-export|xml-export|form-definition-xhtml-export
    test|test-pdf|test-offline|test-formulas
    publish
    save
</property>
```

Buttons combined with the `|` character show as a combined "drop-up" button.

## Messages area

The buttons bar also includes transient messages, which appear in the messages area. Here is an example:

![The buttons bar with a status message](images/buttons-bar-message.png)

### Document status icons and autosave

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

The Form Builder toolbar displays clear document status icons (showing whether changes are saved, unsaved, or autosaved) and supports Form Builder autosave along with canonical-hash oversave protection so saving an unchanged form does not create unnecessary database revisions.

## See also

* [Form editor](form-editor.md)
* [Form area](form-area.md)
* [Toolbox](toolbox.md)
