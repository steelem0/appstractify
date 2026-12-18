# Structured localization syntax

Every localized property accepts either a **shared string** or a **language object**. The Angular framework resolves the object; JSON contains data only. The same structure applies to text, image paths, accessibility labels and external URLs.



```json component
{
  "type": "heading",
  "text": {
    "en": "Welcome",
    "fr": "Bienvenue"
  }
}
```


The property names `en` and `fr` identify configured languages. Copy translated words into their values. Ordinary strings remain literal and unchanged; there is no expression parsing, interpolation, pipe syntax, executable code or extra localization escape language.

## Shared values

Use a plain string when the same value is suitable in every language. Examples include a language-neutral illustration, punctuation, a proper name or one external destination. Plain text is not automatically translated. Supplying a plain English paragraph to a French application is an authoring decision, not a completed French translation.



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


## Language identifiers

`app.json.languages` is an ordered, non-empty list of unique language tags. `defaultLanguage` must appear in it. Every translation key must be configured for that application. Use a lowercase two- or three-letter language, optionally a title-case four-letter script and/or an uppercase two-letter or three-digit region: `en`, `fr`, `de`, `pt-BR`, `zh-Hant`, `zh-Hant-TW`, `es-419`. This is a defined subset of language-tag syntax, not the entire BCP 47 grammar. `english`, `fr_CA`, uppercase `EN` and unconfigured keys are rejected.

To add German, configure `de`, then supply `de` entries on localized values and optional framework-control translations. The complete [three-language application](../examples/README.md#multilingual-example) includes every referenced file and control translation. Regional tags are exact keys; `fr-CA` does not implicitly read `fr` in content maps.

## Fallback order

For an object, use:

1. The selected language's supplied value.
2. The configured default language's supplied value.
3. The first supplied translation in `languages` order.
4. No value if none of those configured translations exists.

A missing translation emits I18N-002 with the source/property/language, even when fallback succeeds. Unknown keys emit I18N-001 and are never fallback candidates. A fallback is not a completed translation. Assets have the additional pairing rules in [localized assets and URLs](localized-assets-and-urls.md).

Required text, informative alternative text, captions, paths and URLs must be nonempty. Sentence/fragment text explicitly permits an empty string to omit that part in a language. An explicitly supplied empty fragment stays empty rather than falling back. Strings are not trimmed. Whitespace-only text can still be poor authored content even when a schema accepts it.

This incomplete example is schema-valid but deliberately triggers a missing-French warning and displays English when French is selected:



```json invalid-localization
{
  "type": "heading",
  "text": {
    "en": "Welcome"
  }
}
```


Correct the warning by supplying the missing entry:



```json component
{
  "type": "heading",
  "text": {
    "en": "Welcome",
    "fr": "Bienvenue"
  }
}
```


## JSON escaping

JSON property names and strings use double quotes. Apostrophes, braces and pipes inside text are ordinary characters; escape double quotes and backslashes according to JSON itself. There is no second parser or second escaping layer.



```json component
{
  "type": "paragraph",
  "text": {
    "en": "The visitor's \"guide\" | A\\B",
    "fr": "Le « guide » du visiteur | A\\B"
  }
}
```


Newlines in a string remain ordinary text whitespace; use another paragraph component for a new paragraph. The framework interpolates text safely rather than treating it as HTML or a template.

## Invalid maps

Empty objects, non-string values and invalid language tags are rejected. Keys not configured by the application are reported even when their syntax is valid.



```json invalid-component
{
  "type": "heading",
  "text": {}
}
```



```json invalid-component
{
  "type": "heading",
  "text": {
    "en": 5,
    "fr": "Bienvenue"
  }
}
```


Use a string or a non-empty map of strings. Do not put fallback fields, language selection, conditions, functions or formatting flags inside the language object.

## Migration from earlier content

Earlier versions used inline English/French expressions with a third fallback value. That format is superseded. Move complete rendered English/French phrases into `en`/`fr` properties and choose the application default language. Literal strings are now returned unchanged; a legacy expression is displayed literally and emits I18N-LEGACY. Its former fallback slot is not a language entry. The supplied demonstration, tutorials and fixtures have been migrated.

Review intentional empty fragments and formerly escaped backslashes during migration. Translate a complete phrase when possible instead of reproducing fragments around an old expression. Do not put the old expression inside a new language value.

## Framework controls

English/French framework labels are built in. Other configured languages can supply optional `app.json.ui` translations for controls, status messages and announcements. Content fallback uses only configured languages; omitted framework controls additionally have the built-in English/French safety fallback, marked with its actual language. I18N-004 identifies missing control translations for additional languages.

See the complete [localization/UI reference](../reference/localization-properties.md), [language switching](language-switching.md) and [bilingual tutorial](../tutorials/building-a-bilingual-app.md). `npm run docs:check` runs the [shared resolver cases](../examples/localization-cases.json).
