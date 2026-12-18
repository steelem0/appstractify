# Write accessible content

## Headings

Use one direct level-1 heading in the section's components, then level-2 topics and level-3 subtopics. Without a direct level-1 heading, the framework inserts the section title. Card titles are visual labels rather than headings.

A skipped rank is structurally valid but problematic:

```json components
[
  {
    "type": "heading",
    "level": 1,
    "text": "Field observations"
  },
  {
    "type": "heading",
    "level": 4,
    "text": "A detail"
  }
]
```

Improved sequence:

```json components
[
  {
    "type": "heading",
    "level": 1,
    "text": "Field observations"
  },
  {
    "type": "heading",
    "level": 2,
    "text": "Leaf shapes"
  },
  {
    "type": "heading",
    "level": 3,
    "text": "Leaf edges"
  }
]
```

The framework warns about skipped ranks/multiple page headings, but cannot determine your intended outline. Keep a level-1 heading out of nested cards to avoid a second automatic page heading.

## Link and button names

“Click here” is valid JSON but does not describe the destination:

```json component
{
  "type": "link",
  "text": "Click here",
  "action": {
    "type": "navigate",
    "target": "/resources"
  }
}
```

Prefer:

```json component
{
  "type": "link",
  "text": "Read the visitor resources",
  "action": {
    "type": "navigate",
    "target": "/resources"
  }
}
```

Use visible words that explain the result. If an ariaLabel is needed, include those visible words. Icon names and ids are not accessible names. An external action can open another browsing context; describe that in nearby content where it affects readers' choices.

## Images

An alt such as “picture” passes structural validation but is not useful:

```json component
{
  "type": "image",
  "src": "images/venue-plan.svg",
  "alt": "Picture"
}
```

Use a purpose-based description and provide essential details as ordinary text:

```json component
{
  "type": "container",
  "children": [
    {
      "type": "image",
      "src": "images/venue-plan.svg",
      "alt": {
        "en": "Three rooms labeled A, B and C are connected from left to right.",
        "fr": "Trois salles nommées A, B et C sont reliées de gauche à droite."
      }
    },
    {
      "type": "paragraph",
      "text": "Room A leads to room B, then room C."
    }
  ]
}
```
Use `decorative: true` with an omitted or empty alt for a purely decorative image. It becomes non-interactive and hidden from assistive technology. Do not declare an informative map decorative to avoid writing an alternative. A caption is visible context; it does not replace alt text. Native image viewing is not implemented.

## Color, wording and layout

State meaning in words: “This activity is unavailable” is better than an unexplained gray button. Avoid “choose the red item” or “see the image on the right.” Pick descriptive section titles and readable short passages. Do not align information with repeated spaces; text reflows differently on phones and at large sizes.

The default palette helps with contrast, including toolbar icons and clear/outline button ink. Authors and theme developers still need to check chosen colors, images, hover/focus/disabled states and forced-color settings. Do not use formatting alone to communicate a safety-critical distinction.

## Bilingual accessibility

Localize alt text, captions, meaningful group labels and action labels as well as headings. The framework changes document lang when switching English/French, but does not detect an untranslated sentence or a poorly chosen fallback. Review fragment order and spacing in both languages.

## Tables, transcripts and unsupported media

There is no current table, audio, video or document-viewer content component. Do not imitate a table with spaces or claim that an image provides accessible table navigation. For now, explain information in paragraphs/cards or link to an accessible external resource. For linked media, provide or choose resources with appropriate captions/transcripts; there is no built-in transcript property. Future table/player contracts must address their own semantics and alternatives before publication.

Continue with the [manual checklist](accessibility-checklist.md).

## Language-specific assets and fallback

Translate image alt, captions and accessibility labels alongside text-bearing asset variants. Use an accompanying localized paragraph for a complex diagram or infographic; short alt alone may omit essential relationships. Decorative images keep an empty alt and no interaction or extra announcements. Image bundles never mix different source/description languages. Fallback names/text carry their actual language attributes, and missing translations remain author diagnostics. Review external destination languages and every configured language, including optional control translations. See [localized assets and URLs](../localization/localized-assets-and-urls.md).
