# Tutorial 1: Your first page

## Learning objectives

Create a valid application configuration and one section containing a heading and a paragraph.

## Prerequisites

Complete [installation](../getting-started/installation.md) and understand [basic JSON](../fundamentals/understanding-json.md). Use a backed-up working copy of the framework. This lesson is self-contained; no earlier tutorial content is required.

The River Museum is fictional. Its content is an authoring example, not visitor information for a real venue.

## Starting directory structure

```text
src/assets/content/
└── schemas/  (existing framework files; do not delete)
```

Keep `src/assets/content/schemas/` unchanged: it belongs to the framework and is imported by validation code. “Empty content” means no application JSON or images, while retaining those schemas. Back up existing content before replacing it.

## Step-by-step instructions

1. Create `app.json`. Its `sections` array names the page to load first. Keep `languages` and `defaultLanguage` consistent.

2. Create `sections/home.json`. The heading is a component object; `level: 1` identifies the page heading. The paragraph is the next object in the ordered `components` array.

3. Save both files and reload the preview. Change the paragraph, save and reload again to see that the content comes from JSON.

### Write the files or copy the complete example

Create the complete JSON files below manually, or copy the exact tutorial application from the repository root (the directory containing `package.json`):

```sh
node -e "require('node:fs').cpSync('docs/examples/first-page', 'src/assets/content', { recursive: true })"
npm run docs:check
npm start
```

The copy overwrites files with matching names; it does not remove unrelated files. Run it only in your backed-up working copy. Keep an already-running development server, or start one with `npm start`; reload `http://localhost:4200` after saving JSON. Review browser diagnostics as well as the command output.

## Complete JSON files

These are complete files, not patches or fragments. Keep property names and structural values unchanged unless the step explicitly changes them.

### `app.json`

```json file=examples/first-page/app.json
{
  "name": "My first application",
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

### `sections/home.json`

```json file=examples/first-page/sections/home.json
{
  "title": "Welcome",
  "components": [
    {
      "type": "heading",
      "level": 1,
      "text": "Welcome"
    },
    {
      "type": "paragraph",
      "text": "This is my first application."
    }
  ]
}
```

## Expected results

The application opens at `/home`. You see “Welcome” and “This is my first application.” The one-page application has no destination cards because none were requested.

Open each declared page directly and refresh it. There should be no content diagnostics for these supplied files. On phones, use the header menu button; on a wide screen, use the persistent navigation.

## Important concepts

An object groups properties, an array determines order, and a section reference points to a separate file. The section title names navigation; the level-one content heading names the visible page.

See [sections](../application/sections.md), [actions](../reference/action-reference.md), and the [component reference](../components/README.md) when looking up an individual property.

## Common mistakes

Do not write `home.json` in `sections`, omit quotation marks, or leave a trailing comma. Use the exact filename `sections/home.json`.

After correcting a mistake, save the file, run `npm run docs:check`, reload the browser, and verify the affected route. The [troubleshooting guide](../validation/troubleshooting.md) pairs symptoms with corrections.

## Optional exercises

Add a second paragraph. Then change the heading text without changing the `home` slug.

## Final directory structure

```text
src/assets/content/
├── schemas/  (keep the existing framework files)
├── app.json
└── sections/
    └── home.json
```

## Review and continue

Run `npm run docs:check` and `npm run build`. Check meaningful headings, link wording, alternative text and language output using the [accessibility checklist](../accessibility/accessibility-checklist.md). A successful build compiles the framework; the content check and browser review verify different things.

Continue to [Your first application](your-first-application.md).
