# Image annotation component

## Overview

The **Image Annotation** component (`fr:wpaint`) allows users to upload or select an image and draw annotations directly on top of it—for example marking damage on a vehicle diagram, highlighting inspection areas, or annotating floor plans. Both the original image and the annotated image are preserved in the form data.

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

The Image Annotation component has been rebuilt from the ground up on native HTML5 Canvas (replacing the legacy `wPaint` and jQuery UI implementation) as a unified card with:

* A docked top toolbar with crisp SVG icons
* Drawing tools: **Pen**, **Highlighter**, **Arrow**, **Line**, **Rectangle**, **Ellipse**, inline **Text**, and **Eraser**
* **Stroke** and **Fill** color pickers sharing the unified color palette with a custom color wheel
* **Undo**, **Redo**, and **Clear** actions
* Full **dark mode** support and an integrated attachment footer

<figure><img src="../images/control-image-annotation-2026.webp" alt="Image Annotation component in light mode" width="559"></figure>

<figure><img src="../images/control-image-annotation-2026-dark.webp" alt="Image Annotation component in dark mode" width="559"></figure>

## Configuration

[\[SINCE Orbeon Forms 2023.1\]](../../release-notes/orbeon-forms-2023.1.md) You can change the initial stroke color with:

```xml
<property
    as="xs:string"
    name="oxf.xforms.xbl.fr.wpaint.start-stroke-color.*.*"
    value="#FF8C00"/>
```

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md) You can customize the swatch color palette with:

```xml
<property
    as="xs:string"
    name="oxf.xforms.xbl.fr.wpaint.color-palette.*.*"
    value=""/>
```

## In Form Builder

To add this component to your form, select **Image Annotation** from the **Attachments** section of the Form Builder toolbox.

## In XForms

When using `<fr:wpaint>` in standalone XForms, bind it to an element that is either empty or contains `<image>` and `<annotation>` child elements (if empty, both elements are created automatically by the component).

## See also

* [Image attachment component](image-attachment.md)
* [Color Selector component](color.md)
* [Handwritten signature component](handwritten-signature.md)
