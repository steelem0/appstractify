# Troubleshooting content and setup

Start with the source file and property path in the diagnostic, fix one cause, save and reload. Use the browser network/console panels when a file is not found or cannot be parsed. Examples marked invalid below are deliberately tested failures.

## JSON syntax

**Symptom:** JSON parse failure, CONFIG-LOAD at startup, or SECTION-LOAD for a page. **Likely cause:** missing quote/comma, comments, or a trailing comma.

```json invalid-json
{"type":"paragraph","text":"Welcome",}
```

Corrected:

```json component
{
  "type": "paragraph",
  "text": "Welcome"
}
```

Check the editor's syntax diagnostic, run `npm run docs:check`, then reload. JSON properties/string values use double quotes; comments are not allowed.

## Required and extra properties

**Message:** SCHEMA-001 with wording such as `must have required property 'text'` or `must NOT have additional properties`.

```json invalid-component
{
  "type": "heading"
}
```

```json component
{
  "type": "heading",
  "text": "A complete heading"
}
```

For images the framework replaces the missing-alt message with `An informative image requires alternative text.` Supply meaningful alt, or explicitly mark genuine decoration. Additional CSS/HTML/framework properties are not accepted merely because they are valid JSON.

## Unsupported component or property value

**Message:** COMPONENT-TYPE, for example `Unknown or missing component type "table".` Only the nine registered components are available. A heading level outside 1–6 produces a SCHEMA-001 range error.

```json invalid-component
{
  "type": "table",
  "rows": []
}
```

```json invalid-component
{
  "type": "heading",
  "text": "Details",
  "level": 7
}
```

Use an available type and rank:

```json component
{
  "type": "paragraph",
  "text": "Explain the information in accessible prose."
}
```

```json component
{
  "type": "heading",
  "text": "Details",
  "level": 2
}
```

Reload and verify the corrected component appears while valid siblings remain visible.

## Incorrect nesting or mixed text forms

**Symptom:** SCHEMA-001 at children, text or sentences. Only cards/containers accept content children; paragraph text and sentences are alternatives.

```json invalid-component
{
  "type": "paragraph",
  "text": "One form",
  "sentences": [
    {
      "text": "Another"
    }
  ]
}
```

```json component
{
  "type": "card",
  "children": [
    {
      "type": "paragraph",
      "text": "A valid nested paragraph."
    }
  ]
}
```

Follow the [paragraph nesting rules](../components/paragraph.md) and recheck the exact child path reported.

## Navigation and sections

**Message:** SECTION-LOAD (`Section file was not found.` or `Section file could not be read as valid JSON.`), SCHEMA-001 pattern error, SECTION-SLUG, SECTION-DUPLICATE, or ACTION-001 (`Unknown internal destination ...`). Ordinary invalid slug syntax is often caught by the schema before the loader runs.

```json invalid-section
{
  "sections": [
    "garden.json"
  ]
}
```

```json section
{
  "sections": [
    "garden"
  ]
}
```

For a collection parent, create `sections/collection/garden.json`, not a root garden file. List it once in that parent's array. A button target is the full route, not the filename:

```json invalid-target
{
  "type": "button",
  "text": "Garden room",
  "action": {
    "type": "navigate",
    "target": "/missing-room"
  }
}
```

```json component
{
  "type": "button",
  "text": "Garden room",
  "action": {
    "type": "navigate",
    "target": "/collection/garden"
  }
}
```

Reload the app, visit `/collection/garden` directly and check the drawer and child menu. If refresh returns a host 404, configure the SPA fallback. If a missing JSON request returns HTML, fix the host's asset handling instead of editing valid JSON.

## Missing or unsafe assets

**Symptom:** IMAGE-LOAD warning and Image unavailable, or missing optional artwork. A correct path pattern does not prove that the file exists.

```json invalid-target
{
  "type": "image",
  "src": "images/missing-plan.svg",
  "alt": "A room plan."
}
```

```json component
{
  "type": "image",
  "src": "images/venue-plan.svg",
  "alt": "Three connected rooms labeled A, B and C."
}
```

Place the file under content/images, preserve filename case, use a supported extension and reload. A remote URL or `images/../private.svg` is not an allowed local source. Inspect the network response and actual decoded image, not just the schema result.

## Malformed localization

**Messages:** I18N-001 for invalid/unconfigured translation values, I18N-002 for missing configured translations, SCHEMA-001 for invalid map shapes/types. Empty maps and invalid value types are rejected. Earlier inline syntax is no longer evaluated; I18N-LEGACY asks for migration.

The Spanish key is not configured by the English/French application, and French is missing:



```json invalid-localization
{
  "type": "paragraph",
  "text": {
    "en": "Welcome",
    "es": "Bienvenido"
  }
}
```

Correct the keys and supply every required translation:



```json component
{
  "type": "paragraph",
  "text": {
    "en": "Welcome",
    "fr": "Bienvenue"
  }
}
```

Run docs:check, reload, and test each configured language. Fallback uses the configured default and configured order, not a third inline value. See [localization syntax](../localization/localization-syntax.md).

## Localized image and URL variants

**Messages:** ASSET-001 identifies a missing image at a language-specific property such as components[0].src.fr. I18N-003 identifies inconsistent thumbnail/fullSrc/alt/description keys. ACTION-001 or SCHEMA-001 identifies an unsafe URL in any variant; I18N-002 identifies a missing URL translation. ASSET-CHECK means the host/network did not permit verification, not that existence was verified.

A missing asset example using the demo context:



```json invalid-target context=demo
{
  "type": "image",
  "src": {
    "en": "images/en/solar-system.svg",
    "fr": "images/missing-fr.svg"
  },
  "alt": {
    "en": "The Sun and eight planets.",
    "fr": "Le Soleil et huit planètes."
  }
}
```

Correct the path or add the actual translated asset:



```json component context=demo
{
  "type": "image",
  "src": {
    "en": "images/en/solar-system.svg",
    "fr": "images/fr/solar-system.svg"
  },
  "alt": {
    "en": "The Sun and eight planets.",
    "fr": "Le Soleil et huit planètes."
  }
}
```

Provide matching keys for optional fullSrc and descriptions. Do not pair a French preview with an English full image. Run docs:check to check every physical file and variant, reload, then exercise the image in each language. For localized external targets, provide a valid HTTP(S) string for every configured language; internal routes stay scalar strings.

## Heading warnings and label quality

**Message:** A11Y-HEADING (`Heading ranks skip a level or contain multiple page headings.`). A nested level-1 heading may coexist with an automatically generated title.

Problematic but structurally valid:

```json components
[
  {
    "type": "heading",
    "level": 1,
    "text": "A page"
  },
  {
    "type": "heading",
    "level": 4,
    "text": "A detail"
  }
]
```

Improved:

```json components
[
  {
    "type": "heading",
    "level": 1,
    "text": "A page"
  },
  {
    "type": "heading",
    "level": 2,
    "text": "A topic"
  },
  {
    "type": "heading",
    "level": 3,
    "text": "A detail"
  }
]
```

Review the rendered outline and screen reader headings. Alt text such as “picture” or labels such as “click here” may pass all structural checks; correct them through [content review](../accessibility/accessible-content.md).

## Duplicate component identities

**Message:** COMPONENT-ID with the duplicate sibling id. IDs are tracking identities, not HTML anchors. Give siblings different names or omit ids.

```json invalid-component
{
  "type": "card",
  "children": [
    {
      "type": "divider",
      "id": "same"
    },
    {
      "type": "divider",
      "id": "same"
    }
  ]
}
```

```json component
{
  "type": "card",
  "children": [
    {
      "type": "divider",
      "id": "first-break"
    },
    {
      "type": "divider",
      "id": "second-break"
    }
  ]
}
```

Reload and confirm the duplicate-identity diagnostic is gone. Repeating an id under a different parent is allowed.

## Application startup and language defaults

**Symptom:** Angular refuses to run under an old Node version, CONFIG-LOAD/SCHEMA-001 stops startup, or CONFIG-LANGUAGE says `The default language must be present in languages.`

```json invalid-app
{
  "name": "Guide",
  "version": "1",
  "languages": [
    "en"
  ],
  "defaultLanguage": "fr",
  "sections": [
    "home"
  ]
}
```

```json app
{
  "name": "Guide",
  "version": "1",
  "languages": [
    "en",
    "fr"
  ],
  "defaultLanguage": "fr",
  "sections": [
    "home"
  ]
}
```

Use a supported Node version, run commands in the package directory, verify app.json exists, and check the network request. A saved supported preference can override the configured default; clear the app's site storage or use a fresh context to check startup language. LANG-STORAGE warns that persistence failed, while session switching can still work.

Build warnings about old Browserslist targets or AJV CommonJS packaging are separate from these JSON errors. A development LCP advisory concerns lazy image performance, not a missing image or invalid schema.
