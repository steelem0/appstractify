# Language selection and reactive updates

Configure an ordered set of language tags in app.json. The default must be included. A single-language application can still use plain strings:



```json app
{
  "name": "Guide de visite",
  "version": "1.0.0",
  "languages": [
    "fr"
  ],
  "defaultLanguage": "fr",
  "sections": [
    "home"
  ]
}
```


For multiple languages, use the header language controls. Their accessible names use each language's own name, including additional languages such as Deutsch. Optional [framework UI translations](../reference/localization-properties.md) let an author translate controls and announcements beyond the built-in English/French catalog.

## What updates

Application/section titles, navigation labels/descriptions, text, accessibility names, informative-image alternatives and captions, thumbnails, full-source selection, section images, logos and external destinations derive from the selected language. The current route, component identities, formatting, page stack and content state remain in place. JSON is not refetched, and a restart/reload is unnecessary for selection changes.

An open web image dialog closes when the language changes. Reopening selects the new coherent variant. This prevents stale full-resolution assets and descriptions.

## Persistence and document language

The framework stores a supported preference in localStorage under `appstractify.language` for the current origin. A supported saved choice overrides the configured default. Unsupported saved choices are ignored. When storage is blocked, LANG-STORAGE warns and switching still works for the current session.

The HTML document language and browser title update reactively. Fallback text and accessible labels use the actual resolved language on their elements; framework control fallbacks are marked as English/French where appropriate. Shared strings inherit the selected content language because they have no declared translation language.

To test the default, clear that storage entry, reload and check the default language. To test persistence, choose another configured language and reload. A different development port or deployment origin has its own browser storage.

## Author review

A missing translation remains a visible diagnostic even if fallback keeps the application usable. Check every configured language, meaningful alt text, complete image bundles, link destinations and heading/label wording. The [complete three-language fixture](../examples/README.md#multilingual-example) supplies English, French and German including control labels. Diagnostic details remain English developer messages, with a localized diagnostics heading.
