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

The Form Builder top navigation bar displays an interactive document status icon indicating the current save state of the form definition. Clicking or activating the icon via keyboard opens a popover describing the state:

- **New document**: No changes have been made yet.
- **Saved**: All changes have been saved.
- **Autosaved**: Changes have been automatically saved as a draft (see [Form Builder autosave](../form-runner/persistence/autosave.md#form-builder-autosave)).
- **Unsaved changes**: There are unsaved changes.

### Oversave protection

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

When you click **Save** on an already-saved form definition, Form Builder checks whether any effective changes exist before writing a new revision to the database:

- If no edits were made—or if edits were made and later undone/reverted—Form Builder compares a canonical SHA-256 hash of the form definition (invariant to attribute order, namespace declaration placement, and `<metadata>` update timestamps/hashes) against the last saved version and skips creating a redundant persistence revision.
- If an autosaved draft exists for the current editing session, clicking **Save** always performs a full save so the draft is properly promoted and cleaned up.
- Form definitions are also saved with normalized inter-element whitespace (eliminating noisy formatting diffs between saves), while **Edit Source** and **XHTML Export** automatically pretty-print the XML on demand for readability.

## See also

* [Form editor](form-editor.md)
* [Form area](form-area.md)
* [Toolbox](toolbox.md)
