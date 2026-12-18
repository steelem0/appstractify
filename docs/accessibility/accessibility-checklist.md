# Accessibility checklist before publication

Complete this against the actual application. Record the browser/device, language, assistive technology, result and any remediation needed. Automated checks alone do not establish WCAG conformance.

## Content and structure

- [ ] Each page has one meaningful level-1 heading and a logical sequence of lower ranks.
- [ ] Navigation titles and descriptions explain destinations; card titles are not mistaken for headings.
- [ ] Links and buttons describe their actions without relying on icon shape, color or position.
- [ ] Any ariaLabel includes the visible label words and has been tested on its actual target element.
- [ ] Informative images have meaningful alternatives; essential diagram details also have readable text equivalents.
- [ ] Decorative images are explicitly decorative, and captions are not used instead of alt.
- [ ] Both languages include meaningful text, alternative descriptions and accessible names.

## Keyboard and focus

- [ ] Start with the keyboard and use the skip link.
- [ ] Open, traverse, expand, collapse and dismiss the drawer without a pointer.
- [ ] Focus is visible, not hidden behind a header, and returns appropriately after dismissal.
- [ ] Internal links, Back, browser history and direct links reach the intended pages.
- [ ] The image viewer opens, traps modal interaction, zooms, scrolls and closes with focus return.
- [ ] Disabled controls do not leave the reader without an explanation or alternative route.

## Appearance and comprehension

- [ ] Text remains readable at 200% size and high zoom/narrow reflow; no content requires horizontal page scrolling merely to read paragraphs.
- [ ] Long French labels and descriptions remain usable on small screens and in different orientations.
- [ ] Text/control/focus contrast has been checked in all relevant states; meaning is not color-only.
- [ ] Reduced-motion and forced-color/high-contrast preferences have been checked.
- [ ] Content is accurate, readable and appropriate for its audience; external resources are accessible too.

## Assistive technology and devices

- [ ] Screen reader users can find main/navigation landmarks, headings, links and button names.
- [ ] Test VoiceOver/TalkBack and the browsers/devices your audience uses, including actual touch gestures and hardware Back where relevant.
- [ ] Confirm modal announcements, image alternatives, page-transition focus and language pronunciation.
- [ ] Investigate every content diagnostic; run the documentation/content checker and targeted tests.

Tables, players and other planned components are not covered by a working renderer today. Revisit this checklist when those features are implemented. See [implementation status](../reference/implementation-status.md) and the [W3C quick reference](https://www.w3.org/WAI/WCAG22/quickref/) for the wider criteria.

- [ ] Every configured language has asset variants/descriptions and external destinations where needed; no incomplete-translation diagnostics are ignored.
- [ ] Full-source images match their thumbnails and descriptions; switching language closes an open viewer safely.
- [ ] Fallback text has its actual language, and additional-language control labels/announcements are supplied through app.ui.
