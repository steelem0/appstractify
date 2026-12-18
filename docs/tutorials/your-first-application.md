# Tutorial 2: Your first application

## Learning objectives

Create two pages, name the application, and control the order of its navigation.

## Prerequisites

Complete [installation](../getting-started/installation.md) and understand [basic JSON](../fundamentals/understanding-json.md). Use a backed-up working copy of the framework. You can start with [Your first page](your-first-page.md), or install this tutorial’s complete fixture directly.

The River Museum is fictional. Its content is an authoring example, not visitor information for a real venue.

## Starting directory structure

```text
src/assets/content/
├── schemas/  (keep the existing framework files)
├── app.json
└── sections/
    └── home.json
```

Keep `src/assets/content/schemas/` unchanged: it belongs to the framework and is imported by validation code. “Empty content” means no application JSON or images, while retaining those schemas. Back up existing content before replacing it.

## Step-by-step instructions

1. Replace `app.json` with the configuration below. The root sections are now `home` followed by `about`.

2. Create both section files. A reference without a corresponding file produces a section-loading error.

3. Reload. Open the side menu and follow About. Return to Home. Reverse the two references temporarily and reload to observe the changed initial destination, then restore the listed order.

### Write the files or copy the complete example

Create the complete JSON files below manually, or copy the exact tutorial application from the repository root (the directory containing `package.json`):

```sh
node -e "require('node:fs').cpSync('docs/examples/first-application', 'src/assets/content', { recursive: true })"
npm run docs:check
npm start
```

The copy overwrites files with matching names; it does not remove unrelated files. Run it only in your backed-up working copy. Keep an already-running development server, or start one with `npm start`; reload `http://localhost:4200` after saving JSON. Review browser diagnostics as well as the command output.

## Complete JSON files

These are complete files, not patches or fragments. Keep property names and structural values unchanged unless the step explicitly changes them.

### `app.json`

```json file=examples/first-application/app.json
{
  "name": "River Museum",
  "version": "1.0.0",
  "languages": [
    "en"
  ],
  "defaultLanguage": "en",
  "sections": [
    "home",
    "about"
  ]
}
```

### `sections/about.json`

```json file=examples/first-application/sections/about.json
{
  "title": "About",
  "components": [
    {
      "type": "heading",
      "level": 1,
      "text": "About the guide"
    },
    {
      "type": "paragraph",
      "text": "This fictional museum guide demonstrates an application built from JSON."
    }
  ]
}
```

### `sections/home.json`

```json file=examples/first-application/sections/home.json
{
  "title": "Home",
  "components": [
    {
      "type": "heading",
      "level": 1,
      "text": "Welcome to River Museum"
    },
    {
      "type": "paragraph",
      "text": "Explore stories, objects and places."
    }
  ]
}
```

## Expected results

The application name is River Museum. `/` redirects to `/home`. Home and About appear in navigation in the configured order; `/about` displays its own page.

Open each declared page directly and refresh it. There should be no content diagnostics for these supplied files. On phones, use the header menu button; on a wide screen, use the persistent navigation.

## Important concepts

A file tree stores content; a reference tree chooses which files belong to the application. Array order affects the first route and navigation order. Creating an unreferenced JSON file does not publish a new route.

See [sections](../application/sections.md), [actions](../reference/action-reference.md), and the [component reference](../components/README.md) when looking up an individual property.

## Common mistakes

Do not assume filenames are sorted automatically, or that a title determines a route. `about.json` is reached through the slug `about`, even when its title is “About the guide”.

After correcting a mistake, save the file, run `npm run docs:check`, reload the browser, and verify the affected route. The [troubleshooting guide](../validation/troubleshooting.md) pairs symptoms with corrections.

## Optional exercises

Add a public employee-handbook page called `policies`. Create its file and add its slug to the array. Do not include confidential material in public assets.

## Final directory structure

```text
src/assets/content/
├── schemas/  (keep the existing framework files)
├── app.json
└── sections/
    ├── about.json
    └── home.json
```

## Review and continue

Run `npm run docs:check` and `npm run build`. Check meaningful headings, link wording, alternative text and language output using the [accessibility checklist](../accessibility/accessibility-checklist.md). A successful build compiles the framework; the content check and browser review verify different things.

Continue to [Building navigation](building-a-navigation-menu.md).
