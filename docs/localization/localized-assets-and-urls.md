# Localized assets and external destinations

Text, accessibility labels, image sources, section images, application logos and external targets use the same string-or-language-map contract. They retain different validation: image paths must be safe local image paths, external destinations must be safe HTTP(S) URLs, and informative descriptions must be nonempty text.

## Shared and translated images

Use one image when it communicates the same information in every language. Translate its alternative text independently:



```json component
{
  "type": "image",
  "src": "images/venue-plan.svg",
  "alt": {
    "en": "Rooms A, B and C are connected in that order.",
    "fr": "Les salles A, B et C sont reliées dans cet ordre."
  }
}
```


For a labeled diagram, supply the corresponding files and descriptions. This complete component uses the existing astronomy demo's assets:



```json component context=demo
{
  "type": "image",
  "src": {
    "en": "images/en/solar-system.svg",
    "fr": "images/fr/solar-system.svg"
  },
  "fullSrc": {
    "en": "images/solar-system-full-en.svg",
    "fr": "images/solar-system-full-fr.svg"
  },
  "alt": {
    "en": "The Sun and eight planets, from Mercury to Neptune. Sizes and distances are illustrative.",
    "fr": "Le Soleil et huit planètes, de Mercure à Neptune. Tailles et distances illustratives."
  },
  "caption": {
    "en": "An original labeled diagram.",
    "fr": "Un diagramme original légendé."
  }
}
```


`fullSrc` is optional and informative-image-only. Omit it to open the resolved `src`; provide it for a larger or more detailed viewer asset. SVG already scales without a larger bitmap. Both properties follow the same safe image-path restrictions. Decorative images cannot supply fullSrc or enable zoom.

## Running example

These actual production-browser screenshots use the same route and component hierarchy, before and after a language change:

![English Solar System page with English labels in the diagram](../assets/localized-diagram-en.png)

![French Solar System page with translated titles, diagram labels, alternative text and caption](../assets/localized-diagram-fr.png)

## Keep image variants coherent

When either source is a language map, select a language in the shared fallback order for which every localized source and informative alt map has an entry. Resolve that variant's caption and ariaLabel only in the same language. Shared strings remain shared. If an optional localized description lacks that variant, omit it instead of taking an incompatible language. Validation reports the incomplete definition as I18N-003; provide matching keys rather than relying on omission.

For example, a French thumbnail with no French fullSrc falls back to a complete English thumbnail/fullSrc/alt bundle when one exists. It never opens an English full image from a French thumbnail. No compatible bundle produces an unavailable image. Missing physical files produce ASSET-001; a later image-load failure produces IMAGE-LOAD. Missing files are errors to correct, not silently completed translations.

The viewer receives already resolved asset/alt/language data. It closes gracefully when the selected language changes; reopening uses the new language and resets zoom. This remains the web dialog, with no native image-viewer implementation. If the viewer-trigger prefix has no translation matching the image description, its accessible name uses the description alone to avoid mixed-language naming; supply app.ui.viewImage for that language.

## Navigation images and branding

Section `image` and application `logo` accept the same localized image-path maps. They update reactively and remain decorative beside their text labels. They are not full content-image definitions: no alt/caption/fullSrc fields are accepted there. A section-menu reads the current section tree and language; no duplicate navigation hierarchy is required.

The diagram above and the demo's `solar-system.image` show language directories and suffixes. Either organization is valid. Paths are explicit; the framework never guesses a language suffix.

```text
images/
├── en/solar-system.svg
├── fr/solar-system.svg
├── solar-system-full-en.svg
├── solar-system-full-fr.svg
└── earth.svg
```

[Asset conventions](../application/assets.md) explain supported extensions, public files and path safety.

## External buttons, links and inline links

Use a map for equivalent destinations with different URLs. This applies to a button, standalone link or actionable fragment:



```json component
{
  "type": "button",
  "text": {
    "en": "Visit the Government of Canada",
    "fr": "Visiter le gouvernement du Canada"
  },
  "action": {
    "type": "external",
    "target": {
      "en": "https://www.canada.ca/en.html",
      "fr": "https://www.canada.ca/fr.html"
    }
  }
}
```



```json component
{
  "type": "paragraph",
  "sentences": [
    {
      "fragments": [
        {
          "text": {
            "en": "Read ",
            "fr": "Consultez "
          }
        },
        {
          "text": {
            "en": "the visitor resources",
            "fr": "les ressources pour les visiteurs"
          },
          "action": {
            "type": "external",
            "target": {
              "en": "https://example.org/en/guide",
              "fr": "https://example.org/fr/guide"
            }
          }
        },
        {
          "text": "."
        }
      ]
    }
  ]
}
```


The example.org URLs are illustrative destinations to replace. Shared URL strings remain supported. Every variant is checked for permitted protocol, credentials, control characters, raw spaces and backslashes, including inactive translations. URLs are never processed as text expressions. Missing configured destinations emit I18N-002; fallback follows the application policy.

Anchors update href and hreflang with the resolved external destination, retain native browser semantics, and use the selected text/accessible label. Buttons resolve again when activated. Language switching does not keep a cached destination from the previous language.

## Internal routes and composition

An internal `navigate.target` remains a single canonical route, such as `/solar-system/mars`, independent of language. Types, ids, slugs, icon names, theme tokens, layout and formatting flags remain structural values. Do not localize them.

Sentence and fragment arrays also retain their order in every language. They cannot contain language-specific arrays or reorder themselves. Preserve explicit spaces and punctuation. If translations need different word order around an inline link, redesign the sentence, use a whole localized sentence followed by a separate descriptive link, or split at a different semantic boundary. Do not assume identical grammar across languages.

## Accessibility and future media

Use meaningful translated alt text for text-bearing images and a localized paragraph for complex explanations; a short alt alone may not convey an infographic. Captions provide context rather than replacing equivalent text. Decorative images keep alt empty and receive no viewer trigger or new announcements. Fallback text/names receive their resolved language through HTML lang attributes.

Documents, downloadable files, audio/video, posters, caption tracks and transcripts are not implemented components. Future implementations must reuse LocalizedValue, apply their own document/media path or URL rules, validate every variant and keep related assets/descriptions synchronized. Their requirements are recorded in [ADR 0003](../adr/0003-localized-content-values.md) and the [roadmap](../roadmap.md), rather than unsupported authoring fields.
