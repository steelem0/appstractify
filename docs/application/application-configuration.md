# Application configuration

`src/assets/content/app.json` is the application's entry point. It gives the application a name, language choices and an ordered set of root sections. It is validated before content renders.

## Minimal configuration

```json app
{
  "name": "Museum guide",
  "version": "1.0.0",
  "languages": [
    "en"
  ],
  "defaultLanguage": "en",
  "sections": [
    "home"
  ]
}
```

Create `sections/home.json` as well; a reference alone does not create a file. A complete first page is shown in [your first app](../getting-started/your-first-app.md).

## Complete property example

```json app
{
  "name": {
    "en": "River Museum",
    "fr": "Musée de la rivière"
  },
  "version": "1.0.0",
  "logo": "images/museum-mark.svg",
  "languages": [
    "en",
    "fr"
  ],
  "defaultLanguage": "en",
  "sections": [
    "home",
    "collection",
    "visit",
    "resources",
    "about"
  ]
}
```
The [application property table](../reference/application-properties.md) documents every field, type, required flag, default and accepted value. There are no additional application settings hidden in the demo.

## Changes and their effects

- Changing `name` updates the drawer brand and browser title suffix. The toolbar uses the current section title when available.
- Changing `sections` changes root order and generated destinations. The first item supplies the redirect for `/` and a fallback destination for top-level Back navigation.
- Changing a section's metadata happens in its section file, not in a second menu list.
- A supported stored language overrides `defaultLanguage`. A fresh browser profile or cleared site storage lets you check the configured default.
- `version` is required string metadata, not an enforced semantic version or an automatic native release number.
- `logo` is a decorative local image beside the application name; omitting it shows a generic glyph.

Save and reload the browser to load changed configuration. The framework eagerly loads the referenced hierarchy during startup; it is not a remote content subscription.

## Boundaries

There is no `theme`, `themeFile`, `startPage`, `routes`, `appId`, `nativeName`, `auth` or `remoteContent` property. Native packaging uses a separate developer configuration. Section order determines the initial route; `defaultLanguage` controls language rather than navigation. Keep the trusted schemas in place. See [implementation status](../reference/implementation-status.md) for differences from earlier plans.

## Additional languages and framework controls

Languages can include configured tags beyond English/French. An optional `ui` object supplies localized framework controls using the same language-map values. See [localization properties](../reference/localization-properties.md) for every key, built-in fallbacks and validation. `name` and optional `logo` can be localized; version and section references remain structural.
