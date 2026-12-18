# Tutorial 4: Rich content

## Learning objectives

Compose all nine components, add original local images, and build formatted text with inline links.

## Prerequisites

Complete [installation](../getting-started/installation.md) and understand [basic JSON](../fundamentals/understanding-json.md). Use a backed-up working copy of the framework. You can start with [Building navigation](building-a-navigation-menu.md), or install this tutorial’s complete fixture directly.

The River Museum is fictional. Its content is an authoring example, not visitor information for a real venue.

## Starting directory structure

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

Keep `src/assets/content/schemas/` unchanged: it belongs to the framework and is imported by validation code. “Empty content” means no application JSON or images, while retaining those schemas. Back up existing content before replacing it.

## Step-by-step instructions

1. Create the Visit and Resources sections and add their references. Copy the two supplied SVG files into `images/` using the asset instructions below.

2. Build the Home container and card. Keep the page heading at level one and the card’s descriptive heading at level two. A card title alone is not a semantic heading.

3. Read the paragraph’s sentence and fragment objects. Sentence objects receive a space between them; fragment boundaries receive no automatic spaces. Keep the space after “Start with ”.

4. Open Visit, activate the informative image, zoom, and close the dialog. Open About and compare the decorative image. Try the Resources internal link; its external example.org destination is an illustration to replace before publication.

### Write the files or copy the complete example

Create the complete JSON files below manually, or copy the exact tutorial application from the repository root (the directory containing `package.json`):

```sh
node -e "require('node:fs').cpSync('docs/examples/rich-content', 'src/assets/content', { recursive: true })"
npm run docs:check
npm start
```

The copy overwrites files with matching names; it does not remove unrelated files. Run it only in your backed-up working copy. Keep an already-running development server, or start one with `npm start`; reload `http://localhost:4200` after saving JSON. Review browser diagnostics as well as the command output.

### Local image files

The complete copy command includes these original SVG assets. If creating the files manually, copy each linked file into `src/assets/content/images/` with the same name:

- [`museum-mark.svg`](../examples/rich-content/images/museum-mark.svg)
- [`venue-plan.svg`](../examples/rich-content/images/venue-plan.svg)

These two assets are a simple labeled plan and a decorative letter mark. They can be reused with these examples. JSON image paths omit `src/assets/content/` and begin with `images/`. The logo and decorative mark are not substitutes for a meaningful page heading.

## Complete JSON files

These are complete files, not patches or fragments. Keep property names and structural values unchanged unless the step explicitly changes them.

### `app.json`

```json file=examples/rich-content/app.json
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
    "visit",
    "resources",
    "about"
  ]
}
```

### `sections/about.json`

```json file=examples/rich-content/sections/about.json
{
  "title": "About",
  "icon": "information-circle-outline",
  "description": "Learn how to use this guide.",
  "components": [
    {
      "type": "heading",
      "level": 1,
      "text": "About this guide"
    },
    {
      "type": "paragraph",
      "text": "This museum is fictional. The sample text and diagrams are teaching material, not operating information for a real venue."
    },
    {
      "type": "image",
      "src": "images/museum-mark.svg",
      "decorative": true,
      "alt": ""
    }
  ]
}
```

### `sections/collection/garden.json`

```json file=examples/rich-content/sections/collection/garden.json
{
  "title": "Garden room",
  "icon": "leaf-outline",
  "description": "Look closely at leaves and seeds.",
  "components": [
    {
      "type": "heading",
      "level": 1,
      "text": "The garden room"
    },
    {
      "type": "card",
      "title": "Notice a pattern",
      "children": [
        {
          "type": "paragraph",
          "text": "Compare the edges of two leaves. Describe what you notice."
        }
      ]
    },
    {
      "type": "button",
      "text": "Return to the collection",
      "action": {
        "type": "navigate",
        "target": "/collection"
      },
      "fill": "outline"
    }
  ]
}
```

### `sections/collection.json`

```json file=examples/rich-content/sections/collection.json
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
      "type": "paragraph",
      "text": "Each room is a child section in the guide."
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

```json file=examples/rich-content/sections/home.json
{
  "title": "Home",
  "icon": "home-outline",
  "description": "Begin your visit.",
  "components": [
    {
      "type": "heading",
      "level": 1,
      "text": "Stories connect us"
    },
    {
      "type": "paragraph",
      "text": "Choose a room, look closely, and follow a question."
    },
    {
      "type": "section-menu",
      "source": "root",
      "layout": "cards"
    },
    {
      "type": "container",
      "ariaLabel": "Plan your visit",
      "children": [
        {
          "type": "card",
          "title": "Before you arrive",
          "children": [
            {
              "type": "heading",
              "level": 2,
              "text": "Make a plan"
            },
            {
              "type": "paragraph",
              "sentences": [
                {
                  "text": "Every object has a story."
                },
                {
                  "fragments": [
                    {
                      "text": "Start with "
                    },
                    {
                      "text": "one question",
                      "bold": true
                    },
                    {
                      "text": "."
                    }
                  ]
                }
              ]
            },
            {
              "type": "button",
              "text": "Plan your visit",
              "action": {
                "type": "navigate",
                "target": "/visit"
              },
              "icon": "arrow-forward-outline",
              "iconPosition": "end",
              "expand": "block"
            }
          ]
        }
      ]
    },
    {
      "type": "divider"
    },
    {
      "type": "paragraph",
      "sentences": [
        {
          "fragments": [
            {
              "text": "Continue with the "
            },
            {
              "text": "visitor resources",
              "action": {
                "type": "navigate",
                "target": "/resources"
              }
            },
            {
              "text": "."
            }
          ]
        }
      ]
    }
  ]
}
```

### `sections/resources.json`

```json file=examples/rich-content/sections/resources.json
{
  "title": "Resources",
  "icon": "book-outline",
  "description": "Keep learning after your visit.",
  "components": [
    {
      "type": "heading",
      "level": 1,
      "text": "Visitor resources"
    },
    {
      "type": "paragraph",
      "text": "The external link below is an example destination. Replace it with your own public resource."
    },
    {
      "type": "link",
      "text": "Open the example resource website",
      "action": {
        "type": "external",
        "target": "https://example.org/"
      }
    },
    {
      "type": "link",
      "text": "Read about this guide",
      "action": {
        "type": "navigate",
        "target": "/about"
      }
    }
  ]
}
```

### `sections/visit.json`

```json file=examples/rich-content/sections/visit.json
{
  "title": "Visit",
  "icon": "map-outline",
  "description": "Read the room plan before you arrive.",
  "image": "images/venue-plan.svg",
  "components": [
    {
      "type": "heading",
      "level": 1,
      "text": "Plan your visit"
    },
    {
      "type": "paragraph",
      "text": "This illustrative plan connects three rooms in a straight line. Replace it with accurate information for your venue."
    },
    {
      "type": "image",
      "src": "images/venue-plan.svg",
      "alt": "Three rooms labeled A, B and C are connected from left to right.",
      "caption": "An original schematic plan for this fictional example."
    },
    {
      "type": "paragraph",
      "sentences": [
        {
          "text": "Room A is followed by room B, then room C."
        }
      ]
    }
  ]
}
```

## Expected results

Home has destination cards and a “Before you arrive” content card, with “one question” in bold and an inline Resources hyperlink. Visit has an informative plan with a caption and zoomable web dialog. About has a decorative mark. No native image-viewer plugin is used.

Open each declared page directly and refresh it. There should be no content diagnostics for these supplied files. On phones, use the header menu button; on a wide screen, use the persistent navigation.

## Important concepts

Containers and cards recursively contain components; paragraphs contain sentences; sentences contain either text or fragments. These are different contracts. Appearance belongs to component properties, and a navigation action describes behavior.

See [sections](../application/sections.md), [actions](../reference/action-reference.md), and the [component reference](../components/README.md) when looking up an individual property.

## Common mistakes

Do not add arbitrary HTML to a paragraph, set both `text` and `sentences`, omit informative-image alt text, or use `/images/venue-plan.svg`. Paths begin `images/` relative to application content.

After correcting a mistake, save the file, run `npm run docs:check`, reload the browser, and verify the affected route. The [troubleshooting guide](../validation/troubleshooting.md) pairs symptoms with corrections.

## Optional exercises

Change the Resources destination to a verified public URL for your own guide. Add a field-guide paragraph using a superscript fragment and a descriptive inline link.

## Final directory structure

```text
src/assets/content/
├── schemas/  (keep the existing framework files)
├── app.json
├── images/
│   ├── museum-mark.svg
│   └── venue-plan.svg
└── sections/
    ├── about.json
    ├── collection/
    │   └── garden.json
    ├── collection.json
    ├── home.json
    ├── resources.json
    └── visit.json
```

## Review and continue

Run `npm run docs:check` and `npm run build`. Check meaningful headings, link wording, alternative text and language output using the [accessibility checklist](../accessibility/accessibility-checklist.md). A successful build compiles the framework; the content check and browser review verify different things.

Continue to [Building a bilingual application](building-a-bilingual-app.md).
