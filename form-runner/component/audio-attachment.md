# Audio attachment component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The `fr:audio-attachment` component lets end users upload audio files and play them back inline directly within Form Runner, while inheriting Orbeon Forms' attachment upload validation, size limits, and persistence storage (relational database or S3).

<figure><img src="../images/control-audio-attachment.webp" alt="Audio Attachment component" width="424"></figure>

## XForms usage

```xml
<fr:audio-attachment ref="voice-note">
    <xf:label>Voice Note</xf:label>
</fr:audio-attachment>
```

## See also

* [Audio](audio.md)
* [Video attachment](video-attachment.md)
* [Attachment](attachment.md)
* [Attachments configuration properties](../../configuration/properties/form-runner-attachments.md)
