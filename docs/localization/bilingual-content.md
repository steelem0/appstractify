# Author bilingual and multilingual content

Keep one application configuration, section tree and component hierarchy. Put translations on individual localized values. You do not duplicate pages or maintain a route for each language.



```json component
{
  "type": "card",
  "title": {
    "en": "Plan your visit",
    "fr": "Préparer votre visite"
  },
  "children": [
    {
      "type": "heading",
      "level": 2,
      "text": {
        "en": "Before you arrive",
        "fr": "Avant votre arrivée"
      }
    },
    {
      "type": "paragraph",
      "text": {
        "en": "Choose a room and read its story.",
        "fr": "Choisissez une salle et découvrez son histoire."
      }
    },
    {
      "type": "button",
      "text": {
        "en": "Read visitor information",
        "fr": "Lire les renseignements de visite"
      },
      "ariaLabel": {
        "en": "Read visitor information before arriving",
        "fr": "Lire les renseignements de visite avant votre arrivée"
      },
      "action": {
        "type": "navigate",
        "target": "/visit"
      }
    }
  ]
}
```


## Which values are localized

Application name, section title/description, headings, paragraphs, sentence/fragment text, card titles, button/link text, ariaLabel, informative-image alt and captions accept shared strings or language objects. Image src/fullSrc, section image, application logo and external target accept the same envelope with their own path/URL validation.

Shared strings are useful for a language-neutral image or destination. They do not claim that English words are translated. For text containing meaningful apostrophes or quotes, use ordinary JSON escaping only.

Structural values stay fixed: component/action types, ids, slugs, internal targets, icon identifiers, layout, theme tokens and formatting flags. A single `/visit` destination renders its content in the selected language.

## Translate meaning and context

Translate complete phrases where possible. Preserve intentional fragment whitespace; use a single localized sentence when languages need different grammar. Fragment ordering is shared, so move an inline action to a separate link when necessary rather than forcing an unnatural translation. The framework does not translate words automatically or reorder arrays.

Accessibility labels and informative descriptions need the same attention as visible headings. Explain embedded image text in the alternative or accompanying localized paragraphs. Do not mark a meaningful diagram decorative. Review both languages with real readers and relevant assistive technology.

## Continue

Use [the exact contract and fallback policy](localization-syntax.md), [localized assets and URLs](localized-assets-and-urls.md), [language switching](language-switching.md), and [the bilingual tutorial](../tutorials/building-a-bilingual-app.md). The [multilingual reference example](../examples/README.md#multilingual-example) adds a third language and every framework-control translation without adding routes or new component types.
