# Accessibility fundamentals

Appstractify targets WCAG 2.2 Level AA. An application's conformance depends on the framework, authored content, configuration and actual use. A successful schema check is not a conformance result.

## Shared responsibilities

| Framework supplies | Author supplies and reviews |
| --- | --- |
| Native headings, paragraphs, links, buttons and separators | A meaningful outline and clear reading order |
| Main/navigation landmarks, skip link and focus handling | Appropriate page/group/menu names |
| Keyboard-operable Ionic controls and visible focus | Descriptive labels and understandable actions |
| Informative-image alt support, explicit decoration, web viewer | Accurate alternative text, captions and text equivalents |
| Language controls, document lang and reactive text selection | Complete, natural English/French translations |
| Responsive rules, theme defaults and reduced-motion styles | Readable content and checks at large text sizes |
| Structural diagnostics and heading warnings | Manual review, accurate information and assistive-technology testing |

Use the [W3C WCAG 2.2 quick reference](https://www.w3.org/WAI/WCAG22/quickref/) for the full criteria. Useful checks include text contrast (normally 4.5:1, or 3:1 for qualifying large text), distinguishable controls, 200% text resizing, and reflow at narrow widths corresponding to high zoom. Those checks are necessary parts of a review, not a complete audit.

## Current shell limitation

The browser accessibility tree currently exposes both the shared main element and a nested Ionic content main landmark. This differs from the earlier single-main design intent. It is a framework follow-up, not something a content author can correct with JSON. Include landmark navigation in assistive-technology review; see [implementation status](../reference/implementation-status.md).

## Start with content decisions

Write a page in a logical sequence, give it a clear title, use headings to organize topics, and name actions by their purpose. Include important information in text rather than color, an icon or a picture alone. Translate accessibility information as carefully as visible content.

The [accessible content guide](accessible-content.md) gives good/bad examples. Use the [publication checklist](accessibility-checklist.md) on every application and on target browsers/devices, including VoiceOver or TalkBack where relevant. Tables, audio/video and document viewers are not active content components; do not invent properties to simulate their accessibility features.
