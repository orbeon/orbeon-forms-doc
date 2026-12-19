# Section templates

## Section template libraries

Form Builder supports defining reusable sections called _section templates_.

Section templates are grouped within _section template libraries_. There can be one library per application name. In addition, a global section template library with the `orbeon` application name is available. This library is made available to all form definitions, no matter what their application name is.

## How section templates work

You create, edit, and publish a section template library from Form Builder as you do with a regular form definition. The only difference is that the form name for a section template library is `library`. This is a special name recognized by Form Builder.

When you publish a section template library form definition, all top-level sections in that form definition are made available to other form definitions created in Form Builder, depending on their application name, and appear in the Form Builder toolbox, which shows:

* **Global section templates.**
  * Those are created and updated with the `orbeon/library` form definition.
* **Application section templates.**
  * Those are created in the current application's `library` form definition.
  * For example all form definitions with app name `acme` can use section templates defined in the `acme/library` form definition in addition to the global `orbeon/library` section templates.

The title of the section in the section template library form definition is used as the title of the section template that shows in the toolbox.

For example, you can create a generic "US Address" section and reuse it in multiple forms:

<figure><img src="images/fb-section-template-library.webp" alt="Defining a section template in Form Builder" width="686"></figure>

Section templates can contain:

* nested grids, with or without repeats
* nested subsections, with or without repeats
* services and actions (see below)

When you click on a given section template, the section is inserted into the form after the currently selected section. You can then select a new title for the section. It is possible to include a section template more than once.

The section appears with read-only fields (which means that you cannot change properties of the controls once inserted):

<figure><img src="images/fb-section-template-use.webp" alt="Using section templates in Form Builder" width="686"></figure>

When deploying the form, section templates appear like regular editable sections:

![Section templates in Form Runner](../form-runner/images/fr-section-template.webp)

[\[SINCE Orbeon Forms 2021.1\]](../release-notes/orbeon-forms-2021.1.md)

In Form Builder, the inserted section templates show, at the top, the following information:

* section template library name
* section template section name
* section template library version

[\[SINCE Orbeon Forms 2023.1.1\]](../release-notes/orbeon-forms-2023.1.1.md)

When inserting a section template, the following information is copied over to the current form:

* section title
* section help
* custom CSS classes
* Visibility and Readonly formulas for the section itself

Visibility and Readonly formulas are special, as, when edited within the library:

* it usually doesn't make sense for these formulas to refer to control values _within_ the section itself
* they can refer to data and form controls from other sections

However, when inserted into a form, these formulas typically do not have access to other sections. As a workaround, they can depend on the enclosing form's data using formulas of the following shape:

```
xxf:instance('|fr-form-instance|')//my-control-name
```

In addition, they can depend on values from known sections using the `fr:control-string-value()` function, for example:

```
fr:control-string-value('my-control-name', false(), 'my-section-name')
```

If possible, the section name from the library is now preserved. If there is already a section with the same name in the enclosing form, a new name is generated.

After insertion, you can modify those settings using the "Section/Grid Settings" dialog.

## Services and actions

### Introduction

Actions involving controls in a given section are automatically included with the section template, along with the services called by the actions.

### Cross-section actions

[\[SINCE Orbeon Forms 2021.1\]](../release-notes/orbeon-forms-2021.1.md)

When editing a library form, you can define actions involving controls present in more than one section. For example, you can define an action that sets the value of a control in one section based on the value of a control in another section, and that is triggered by the activation of a button that is in a third section.

However, when using sections from the library in a form, nothing prevents you from only including one of the sections. What should then happen with cross-section actions?

With [Orbeon Forms 2021.1](../release-notes/orbeon-forms-2021.1.md), there is limited support for this kind of scenario. For each section template:

1. Orbeon Forms gathers actions that:
   * can update at least one control of the current section (for example with "Set control value" result)
   * or update no control at all but are triggered by a control of the current section (for example with a button activation)
2. Gathers the services that are used by the actions kept in step 1.

A resulting section template will include the actions and services gathered above in steps 1 and 2.

Following this logic, a given action or service can get included in multiple sections.

Limitations:

* In general, an action can update controls in multiple sections. If that's the case, then that action will be included in all sections that include the controls that are updated by the action. This means that the action and associated service can run more than once.
* If a section template includes cross-section actions, and the related sections are all included in the destination form, they will be automatically connected. If a section is missing, however, then the behavior might be unexpected. It is up to the form author to ensure that the resulting form includes the required section templates.

[\[SINCE Orbeon Forms 2022.1.2\]](../release-notes/orbeon-forms-2022.1.2.md)

Actions and related listeners using the [Action Syntax](/form-builder/actions-syntax.md) are also included in section templates.

## Updating section templates

When you open Form Builder, the latest version of the controls and section templates is retrieved from the database and shown in the toolbox.

If you make changes to section templates by modifying and publishing a library form, you must reload the toolbox in your form to reflect the latest changes using the "Reload Toolbox" icon at the top of the toolbox (Orbeon Forms 2017.1 and earlier) or the "Reload Toolbox" button in the "Advanced" tab (Orbeon Forms 2017.2).

### 2026.1 enhancements

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

* **Direct library creation and editing**: The toolbox provides direct links to create or edit your global and application section template libraries.
* **Hover identification**: Hovering over an inserted section template reveals its library and template name.
* **Cross-template value dependencies & actions**: Supports value dependencies across section templates, targeting controls inside named section templates with `control-setvalue`, and `<fr:repeat-*>` actions inside unmerged section templates.
* **Revision history & publish tracking**: Section template provenance is tracked for publish status (**Updated section library**), and section templates are supported in [Form Runner Revision History](../form-runner/feature/revision-history.md).

<figure><img src="images/fb-toolbox-advanced.webp" alt="Advanced tab in Form Builder toolbox" width="229"></figure>

For more about reloading, see [Reloading the toolbox](toolbox.md#reloading-the-toolbox)

Note that when you publish your form, the section templates _currently_ loaded in Form Builder at the time of publishing are included with the published form. This means that changes to section templates after the deployment of a form do not affect the deployed form. If you need to update a deployed form with a new version of controls, you must re-publish the form.

## Versioning of section templates

[\[SINCE Orbeon Forms 2019.1\]](../release-notes/orbeon-forms-2019.1.md)

When [versioning](../form-runner/feature/versioning.md) is available:

* Form Builder allows you to publish multiple versions of a section templates library.
* Form Builder allows you to select which version of a section templates library you want to use in a particular form definition.

For example, if you have published versions 1, 2 and 3 of the `acme` library form, the toolbox shows a dropdown with those versions.

<figure><img src="images/fb-section-templates-v2.webp" alt="Version 2 of the section templates library" width="223"></figure>

When you select a particular version, the toolbox reloads with the latest published form definition with that version.

A section templates library may contain different versions of a given section template, identified by section name, or add or remove section templates compared with other versions of the library.

If the form definition currently being edited is using a section template which is not present in the section template library chosen, the section content appears empty.

For more about reloading, see [Reloading the toolbox](toolbox.md#reloading-the-toolbox)

## Merging section templates

### Availability

\[SINCE Orbeon Forms 2017.2]

### Merging

You can merge section templates into your current form definition with the "Merge Section Template" icon associated with the section:

<figure><img src="images/fb-section-template-unmerged.webp" alt="Unmerged section template" width="710"></figure>

After activating the icon, a dialog shows:

<figure><img src="images/fb-control-names-merge.webp" alt="Control Names dialog" width="531"></figure>

The dialog shows a list of all control names within the section template and how they will be changed after the merge. Since control names are unique within a form definition, two controls cannot have the same name. Names that are available show in green. Names that conflict show in yellow and an automatic name is generated.

You can optionally set a prefix and/or a suffix for all names. This can help prevent automatic generation of names. For example, you could insert a US Address twice:

* first, with all control names prefixed by `shipping-`
* second, with all control names prefixed by `billing-`

<figure><img src="images/fb-control-names-merge-prefix.webp" alt="Control Names dialog with prefix" width="531"></figure>

_NOTE: The enclosing section name itself is not part of this renaming process, as the section was already part of the containing form definition and therefore its name was already unique._

After merging the section template, it becomes part of the current form definition and is completely unlinked from the original section template. You can modify the section and its content as if it had been directly created by hand within the form definition:

<figure><img src="images/fb-section-template-merged.webp" alt="Merged section template" width="714"></figure>

This also means that if you make changes to the section templates library and reload the toolbox, the merged section template does not update.

### Limitations

Services and actions in the section template are _not_ merged into the enclosing form.

## See also

* [Toolbox](toolbox.md)
* [HTTP services](http-services.md)
* [Database services](database-services.md)
* [Simple Actions](/form-builder/actions.md)
