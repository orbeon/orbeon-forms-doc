# Accessibility

## Overview

Orbeon Forms is designed to produce accessible web forms and PDF documents supporting keyboard-only users and assistive technologies such as screen readers.

For formal WCAG 2.1 Level A/AA and Revised Section 508 conformance reporting for Form Runner, see [VPAT® 2.5 — Revised Section 508 Edition](vpat-508.md). For tagged, accessible PDF and PDF/A generation, see [Accessibility and PDF/A support](pdf-automatic.md#accessibility-and-pdfa-support).

## Key accessibility features

### Landmarks, headings, and grouping

- **Main landmark** [\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md): The Form Runner body container includes `role="main"` so screen-reader and keyboard users can jump directly to form content.
- **Section grouping for screen readers** [\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md): Each section's content area renders `role="group"` linked via `aria-labelledby` to its section title, so assistive technologies announce the enclosing section name alongside field labels.
- **Semantic section headings**: Form Runner renders nested sections with semantic heading levels (`<h2>`, `<h3>`, etc.). [\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md) Form Builder also maintains matching semantic `<h2>`/`<h3>`… section headings at design time as sections are inserted or moved.

### Keyboard navigation

- **Skip to main content link** [\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md), 2025.1.4: Standalone Form Runner pages render a visually hidden **Skip to main content** link as the first focusable element in the navigation bar (WCAG 2.4.1 Bypass Blocks) that becomes visible on keyboard focus and jumps directly to `#fr-main-content`. See [Skip to main content link](navbar.md#skip-to-main-content-link).
- **Direct tab focus inside control groups** [\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md): [`oxf.xforms.a11y.focus-on-groups`](../../configuration/properties/xforms.md#focus-on-control-groups) defaults to `false`, so tabbing through a form lands directly on the first (or selected) radio button, checkbox, or interactive control inside a group rather than stopping on the group container first.
- **Consistent focus rings** [\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md): Form controls, buttons, and split buttons render clear, consistent focus outlines across light and dark modes.
- **Arrow-key dropdown menu navigation** [\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md): Dropdown menus across Form Runner and Form Builder (including navigation bar menus and repeated grid/section row action menus) support `ArrowDown`, `ArrowUp`, `Home`, and `End` keys, skip disabled items, and restore focus to the triggering row/section menu button when closed.
- **Keyboard shortcuts**: See [Form Runner keyboard shortcuts](keyboard-shortcuts.md) and [Form Builder keyboard shortcuts](../../form-builder/keyboard-shortcuts.md).

### Dialogs, validation feedback, and status announcements

- **Accessible names and labels** [\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md): `<xxf:dialog>` dialogs with an `<xf:label>` automatically receive `aria-labelledby` pointing to the dialog title header (preserving any author-supplied `aria-label` or `aria-labelledby`), so screen readers announce dialog titles on open and update them if the title changes dynamically. Interactive controls including the navbar user menu, split-button caret toggles, Formatted Text Area, and form header thumbnails also provide accessible names and labels.
- **Validation count badges and popovers** [\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md): Error, warning, and info count badges in the top status bar are keyboard-focusable buttons with localized ARIA labels (for example, *"2 errors"*) that open an accessible popover explaining the count, dismissible with `Escape`.
- **Loading indicator announcements** [\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md): A polite ARIA live region (`role="status"`, `aria-live="polite"`) announces localized loading start and completion messages for both modal loading overlays and inline button spinners.
- **Wizard section status for screen readers** [\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md): In Wizard views where visual section status badges are hidden to save space, section completion and validation status text remains exposed to screen readers (`sr-only`) rather than hidden from the accessibility tree.

### Color contrast and themes

- **WCAG AA contrast in the 2026 theme** [\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md): The default `2026` theme meets WCAG AA contrast ratios in both light and dark modes, including ≥ 4.5:1 for text, labels, hints, placeholders, links, and button labels, and ≥ 3:1 for form control and button borders. See [Themes](../styling/themes.md) and [Dark mode](dark-mode.md).
- **WCAG AA link and placeholder contrast in the 2025 theme** [\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md): The updated `2025` theme meets WCAG AA contrast requirements for links and control placeholders in light and dark modes.

## See also

- [VPAT® 2.5 — Revised Section 508 Edition](vpat-508.md)
- [Focus on control groups (`oxf.xforms.a11y.focus-on-groups`)](../../configuration/properties/xforms.md#focus-on-control-groups)
- [Accessibility and PDF/A support](pdf-automatic.md#accessibility-and-pdfa-support)
- [Form Runner keyboard shortcuts](keyboard-shortcuts.md)
