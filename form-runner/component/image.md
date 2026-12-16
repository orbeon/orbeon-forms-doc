# Image component

## Availability

[SINCE Orbeon Forms 2016.1]

## What it does

The `fr:image` component shows an image. Unlike [fr:image-attachment](image-attachment.md), `fr:image` doesn't have an associated upload control and cannot be changed by the end-user of a form.

<figure><img src="../images/control-static-image.webp" alt="Static Image component" width="424"></figure>

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md) You can configure the display size of a static image directly in Form Builder's Control Settings dialog.

## Basic usage

```xml
<fr:image bind="my-image-bind">
    <xf:label ref="$form-resources/my-image/label"/>
</fr:image>
```

The URL of the image is stored in instance data via a single-node binding, here using `bind`.

## Form Runner usage

When in the Form Runner context, `fr:image` retrieves the resource while passing the `Orbeon-Form-Definition-Version` HTTP header when available.

## Compatibility notes

Prior to Orbeon Forms 2016.1, a plain `xf:output` was produced by Form Builder to achieve similar, but less explicit, behavior.

## See also

- [Image attachment component](image-attachment.md)
- [Attachment component](attachment.md)
- [Video component](video.md)