# Tutorial 3: Building navigation

## Learning objectives

Generate root navigation cards, add a nested page, and reuse internal actions in a button and a hyperlink.

## Prerequisites

Complete [installation](../getting-started/installation.md) and understand [basic JSON](../fundamentals/understanding-json.md). Use a backed-up working copy of the framework. You can start with [Your first application](your-first-application.md), or install this tutorial’s complete fixture directly.

The River Museum is fictional. Its content is an authoring example, not visitor information for a real venue.

## Starting directory structure

```text
src/assets/content/
├── schemas/  (keep the existing framework files)
├── app.json
└── sections/
    ├── about.json
    └── home.json
```

Keep `src/assets/content/schemas/` unchanged: it belongs to the framework and is imported by validation code. “Empty content” means no application JSON or images, while retaining those schemas. Back up existing content before replacing it.

## Step-by-step instructions

1. Add `collection` between `home` and `about` in `app.json` and create `sections/collection.json`.

2. Create `sections/collection/garden.json`. Collection references the immediate child slug `garden`; it does not repeat `collection/`.

3. Add the root `section-menu` on Home and the children `section-menu` on Collection, exactly as shown below. They derive their destinations from the section tree.

4. Follow the Garden button and About link. Open Collection and follow its Garden card. Change Garden’s title and description in its section file, then reload: navigation reflects the new metadata.

### Write the files or copy the complete example

Create the complete JSON files below manually, or copy the exact tutorial application from the repository root (the directory containing `package.json`):

```sh
node -e "require('node:fs').cpSync('docs/examples/navigation', 'src/assets/content', { recursive: true })"
npm run docs:check
npm start
```

The copy overwrites files with matching names; it does not remove unrelated files. Run it only in your backed-up working copy. Keep an already-running development server, or start one with `npm start`; reload `http://localhost:4200` after saving JSON. Review browser diagnostics as well as the command output.

## Complete JSON files

These are complete files, not patches or fragments. Keep property names and structural values unchanged unless the step explicitly changes them.

### `app.json`

```json file=examples/navigation/app.json
{
  "name": "River Museum",
  "version": "1.0.0",
  "languages": [
    "en"
  ],
  "defaultLanguage": "en",
  "sections": [
    "home",
    "collection",
    "about"
  ]
}
```

### `sections/about.json`

```json file=examples/navigation/sections/about.json
{
  "components": [
    {
      "type": "heading",
      "level": 1,
      "text": "About this guide"
    },
    {
      "type": "paragraph",
      "text": "This example has one nested room and automatically generated navigation."
    }
  ]
}
```

### `sections/collection/garden.json`

```json file=examples/navigation/sections/collection/garden.json
{
  "title": "Garden room",
  "icon": "leaf-outline",
  "components": [
    {
      "type": "heading",
      "level": 1,
      "text": "The garden room"
    },
    {
      "type": "paragraph",
      "text": "Look for patterns in the shapes of leaves and seeds."
    }
  ]
}
```

### `sections/collection.json`

```json file=examples/navigation/sections/collection.json
{
  "title": "Collection",
  "icon": "albums-outline",
  "description": "Find a room and follow its stories.",
  "components": [
    {
      "type": "heading",
      "level": 1,
      "text": "Explore the collection"
    },
    {
      "type": "section-menu",
      "source": "children",
      "layout": "cards"
    }
  ],
  "sections": [
    "garden"
  ]
}
```

### `sections/home.json`

```json file=examples/navigation/sections/home.json
{
  "title": "Home",
  "components": [
    {
      "type": "heading",
      "level": 1,
      "text": "Choose a place to begin"
    },
    {
      "type": "section-menu",
      "source": "root",
      "layout": "cards"
    },
    {
      "type": "button",
      "text": "Visit the garden room",
      "action": {
        "type": "navigate",
        "target": "/collection/garden"
      }
    },
    {
      "type": "link",
      "text": "About this guide",
      "action": {
        "type": "navigate",
        "target": "/about"
      }
    }
  ]
}
```

## Expected results

Home shows Collection and About cards, excluding Home itself. Collection shows one Garden destination. The Garden button resolves `/collection/garden`, while the About hyperlink resolves `/about`. The drawer and cards use the same titles.

Open each declared page directly and refresh it. There should be no content diagnostics for these supplied files. On phones, use the header menu button; on a wide screen, use the persistent navigation.

## Important concepts

Section menus select existing nodes rather than declaring a second set of links. A root menu selects root siblings other than its owner; a children menu selects the owner’s immediate children. Buttons and links use action objects instead.

See [sections](../application/sections.md), [actions](../reference/action-reference.md), and the [component reference](../components/README.md) when looking up an individual property.

## Common mistakes

Do not put `action` or `items` on `section-menu`. Do not put `collection/garden` in a child reference. Use an absolute `/collection/garden` only in the action target.

After correcting a mistake, save the file, run `npm run docs:check`, reload the browser, and verify the affected route. The [troubleshooting guide](../validation/troubleshooting.md) pairs symptoms with corrections.

## Optional exercises

Add a `river-room` sibling of Garden. Give it a title, icon and description, and verify both navigation presentations update. Try `layout: "list"` on the Collection menu.

## Final directory structure

```text
src/assets/content/
├── schemas/  (keep the existing framework files)
├── app.json
└── sections/
    ├── about.json
    ├── collection/
    │   └── garden.json
    ├── collection.json
    └── home.json
```

## Review and continue

Run `npm run docs:check` and `npm run build`. Check meaningful headings, link wording, alternative text and language output using the [accessibility checklist](../accessibility/accessibility-checklist.md). A successful build compiles the framework; the content check and browser review verify different things.

Continue to [Rich content](rich-content.md).
