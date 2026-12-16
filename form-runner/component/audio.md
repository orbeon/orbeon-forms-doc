# Audio component

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

## Overview

The `fr:audio` component embeds a static HTML5 audio player directly inside a form—useful for playing instructions, language prompts, or reference recordings provided by the form author.

<figure><img src="../images/control-audio.webp" alt="Static Audio component" width="424"></figure>

In Form Builder, upload or link an audio file directly on the **Static Audio** control.

## XForms usage

```xml
<fr:audio ref="instruction-audio">
    <xf:label>Audio Instructions</xf:label>
</fr:audio>
```

## See also

* [Audio attachment](audio-attachment.md)
* [Video](video.md)
* [Image](image.md)
