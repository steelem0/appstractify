# Tutorial 7: Building a complete application

## Learning objectives

Build a complete bilingual museum guide from an empty application-content area, with nested navigation, every available component, original assets and a publication review.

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

1. Begin with only the framework-owned `schemas/` directory in the content area of a backed-up working copy. Create the `sections/` and `images/` directories. You do not need to scaffold Angular or create a theme file.

2. Create `app.json` below. Its five ordered root references define the application. The logo uses a local decorative asset; it does not set the native application icon.

3. Create every listed section, including the nested Collection/Garden file. Home combines a root menu with a content card; Collection combines an introduction with a children menu. Read the English/French language objects while keeping the hierarchy shared.

4. Copy the two supplied SVG assets into `images/`. Review their meaning, descriptions and captions. Replace the fictional museum content and illustrative external destination with accurate, reviewed content for your application.

5. Run the checks below, open every destination directly, switch languages, exercise Back and image zoom, and complete the accessibility checklist. Use the web deployment guide for a production build; native packaging requires the separate preparation guides.

### Write the files or copy the complete example

Create the complete JSON files below manually, or copy the exact tutorial application from the repository root (the directory containing `package.json`):

```sh
node -e "require('node:fs').cpSync('docs/examples/complete-app', 'src/assets/content', { recursive: true })"
npm run docs:check
npm start
```

The copy overwrites files with matching names; it does not remove unrelated files. Run it only in your backed-up working copy. Keep an already-running development server, or start one with `npm start`; reload `http://localhost:4200` after saving JSON. Review browser diagnostics as well as the command output.

### Local image files

The complete copy command includes these original SVG assets. If creating the files manually, copy each linked file into `src/assets/content/images/` with the same name:

- [`museum-mark.svg`](../examples/complete-app/images/museum-mark.svg)
- [`venue-plan.svg`](../examples/complete-app/images/venue-plan.svg)

These two assets are a simple labeled plan and a decorative letter mark. They can be reused with these examples. JSON image paths omit `src/assets/content/` and begin with `images/`. The logo and decorative mark are not substitutes for a meaningful page heading.

## Complete JSON files

These are complete files, not patches or fragments. Keep property names and structural values unchanged unless the step explicitly changes them.

### `app.json`

```json file=examples/complete-app/app.json
{
  "name": {
    "en": "River Museum",
    "fr": "Musée de la rivière"
  },
  "version": "1.0.0",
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
  ],
  "logo": "images/museum-mark.svg"
}
```
### `sections/about.json`

```json file=examples/complete-app/sections/about.json
{
  "title": {
    "en": "About",
    "fr": "À propos"
  },
  "icon": "information-circle-outline",
  "description": {
    "en": "Learn how to use this guide.",
    "fr": "Découvrez comment utiliser ce guide."
  },
  "components": [
    {
      "type": "heading",
      "level": 1,
      "text": {
        "en": "About this guide",
        "fr": "À propos de ce guide"
      }
    },
    {
      "type": "paragraph",
      "text": {
        "en": "This museum is fictional. The sample text and diagrams are teaching material, not operating information for a real venue.",
        "fr": "Ce musée est fictif. Les textes et les schémas servent à l’apprentissage et ne décrivent pas un établissement réel."
      }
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

```json file=examples/complete-app/sections/collection/garden.json
{
  "title": {
    "en": "Garden room",
    "fr": "Salle du jardin"
  },
  "icon": "leaf-outline",
  "description": {
    "en": "Look closely at leaves and seeds.",
    "fr": "Observez les feuilles et les graines."
  },
  "components": [
    {
      "type": "heading",
      "level": 1,
      "text": {
        "en": "The garden room",
        "fr": "La salle du jardin"
      }
    },
    {
      "type": "card",
      "title": {
        "en": "Notice a pattern",
        "fr": "Repérer un motif"
      },
      "children": [
        {
          "type": "paragraph",
          "text": {
            "en": "Compare the edges of two leaves. Describe what you notice.",
            "fr": "Comparez le bord de deux feuilles. Décrivez ce que vous observez."
          }
        }
      ]
    },
    {
      "type": "button",
      "text": {
        "en": "Return to the collection",
        "fr": "Retourner à la collection"
      },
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

```json file=examples/complete-app/sections/collection.json
{
  "title": {
    "en": "Collection",
    "fr": "Collection"
  },
  "icon": "albums-outline",
  "description": {
    "en": "Find a room and follow its stories.",
    "fr": "Découvrez une salle et ses histoires."
  },
  "components": [
    {
      "type": "heading",
      "level": 1,
      "text": {
        "en": "Explore the collection",
        "fr": "Explorer la collection"
      }
    },
    {
      "type": "paragraph",
      "text": {
        "en": "Each room is a child section in the guide.",
        "fr": "Chaque salle est une sous-section du guide."
      }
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

```json file=examples/complete-app/sections/home.json
{
  "title": {
    "en": "Home",
    "fr": "Accueil"
  },
  "icon": "home-outline",
  "description": {
    "en": "Begin your visit.",
    "fr": "Commencez votre visite."
  },
  "components": [
    {
      "type": "heading",
      "level": 1,
      "text": {
        "en": "Stories connect us",
        "fr": "Les histoires nous relient"
      }
    },
    {
      "type": "paragraph",
      "text": {
        "en": "Choose a room, look closely, and follow a question.",
        "fr": "Choisissez une salle, observez et suivez une question."
      }
    },
    {
      "type": "paragraph",
      "text": {
        "en": "Use the language controls to read in English or French. Each card names its destination.",
        "fr": "Utilisez les commandes de langue pour lire en anglais ou en français. Chaque carte indique sa destination."
      }
    },
    {
      "type": "section-menu",
      "source": "root",
      "layout": "cards"
    },
    {
      "type": "container",
      "ariaLabel": {
        "en": "Plan your visit",
        "fr": "Préparer votre visite"
      },
      "children": [
        {
          "type": "card",
          "title": {
            "en": "Before you arrive",
            "fr": "Avant votre arrivée"
          },
          "children": [
            {
              "type": "heading",
              "level": 2,
              "text": {
                "en": "Make a plan",
                "fr": "Préparez votre parcours"
              }
            },
            {
              "type": "paragraph",
              "sentences": [
                {
                  "text": {
                    "en": "Every object has a story.",
                    "fr": "Chaque objet a une histoire."
                  }
                },
                {
                  "fragments": [
                    {
                      "text": {
                        "en": "Start with ",
                        "fr": "Commencez par "
                      }
                    },
                    {
                      "text": {
                        "en": "one question",
                        "fr": "une question"
                      },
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
              "text": {
                "en": "Plan your visit",
                "fr": "Préparer votre visite"
              },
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
              "text": {
                "en": "Continue with the ",
                "fr": "Poursuivez avec les "
              }
            },
            {
              "text": {
                "en": "visitor resources",
                "fr": "ressources pour les visiteurs"
              },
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

```json file=examples/complete-app/sections/resources.json
{
  "title": {
    "en": "Resources",
    "fr": "Ressources"
  },
  "icon": "book-outline",
  "description": {
    "en": "Keep learning after your visit.",
    "fr": "Poursuivez vos découvertes après la visite."
  },
  "components": [
    {
      "type": "heading",
      "level": 1,
      "text": {
        "en": "Visitor resources",
        "fr": "Ressources pour les visiteurs"
      }
    },
    {
      "type": "paragraph",
      "text": {
        "en": "The external link below is an example destination. Replace it with your own public resource.",
        "fr": "Le lien externe ci-dessous est un exemple. Remplacez-le par votre propre ressource publique."
      }
    },
    {
      "type": "link",
      "text": {
        "en": "Open the example resource website",
        "fr": "Ouvrir le site de ressources de l’exemple"
      },
      "action": {
        "type": "external",
        "target": "https://example.org/"
      }
    },
    {
      "type": "link",
      "text": {
        "en": "Read about this guide",
        "fr": "Lire la présentation de ce guide"
      },
      "action": {
        "type": "navigate",
        "target": "/about"
      }
    }
  ]
}
```
### `sections/visit.json`

```json file=examples/complete-app/sections/visit.json
{
  "title": {
    "en": "Visit",
    "fr": "Visite"
  },
  "icon": "map-outline",
  "description": {
    "en": "Read the room plan before you arrive.",
    "fr": "Consultez le plan des salles avant votre arrivée."
  },
  "image": "images/venue-plan.svg",
  "components": [
    {
      "type": "heading",
      "level": 1,
      "text": {
        "en": "Plan your visit",
        "fr": "Préparer votre visite"
      }
    },
    {
      "type": "paragraph",
      "text": {
        "en": "This illustrative plan connects three rooms in a straight line. Replace it with accurate information for your venue.",
        "fr": "Ce plan illustratif relie trois salles en ligne droite. Remplacez-le par les renseignements de votre établissement."
      }
    },
    {
      "type": "image",
      "src": "images/venue-plan.svg",
      "alt": {
        "en": "Three rooms labeled A, B and C are connected from left to right.",
        "fr": "Trois salles nommées A, B et C sont reliées de gauche à droite."
      },
      "caption": {
        "en": "An original schematic plan for this fictional example.",
        "fr": "Plan schématique original pour cet exemple fictif."
      }
    },
    {
      "type": "paragraph",
      "sentences": [
        {
          "text": {
            "en": "Room A is followed by room B, then room C.",
            "fr": "La salle A mène à la salle B, puis à la salle C."
          }
        }
      ]
    }
  ]
}
```
## Expected results

You have six routes: `/home`, `/collection`, `/collection/garden`, `/visit`, `/resources`, `/about`. Home presents four root destinations, Collection presents Garden, and both English and French use those same routes. The logo appears in the shell. All nine built-in component types are used across the guide.

Open each declared page directly and refresh it. There should be no content diagnostics for these supplied files. On phones, use the header menu button; on a wide screen, use the persistent navigation.

## Important concepts

An application combines configuration, a recursively referenced section tree, composable content and local assets. Navigation derives from section metadata. Text and asset localization do not duplicate structure. Native identity, global theme customization and signing are separate framework/platform concerns.

See [sections](../application/sections.md), [actions](../reference/action-reference.md), and the [component reference](../components/README.md) when looking up an individual property.

## Common mistakes

Do not delete the imported framework schemas, leave referenced files behind, or treat `app.json.version` as an Android/iOS package version. Old unreferenced files still ship as public assets: remove obsolete content deliberately before publishing.

After correcting a mistake, save the file, run `npm run docs:check`, reload the browser, and verify the affected route. The [troubleshooting guide](../validation/troubleshooting.md) pairs symptoms with corrections.

## Optional exercises

Adapt the guide to a public reference manual or field guide. Add a second collection child and verify automatic navigation. Add language-specific assets or external URLs using the [localization guide](../localization/localized-assets-and-urls.md). Rework the image descriptions to match your own assets, and have someone unfamiliar with the application complete a task in each language.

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

Prepare distribution using [Web deployment](../deployment/web.md), [Android preparation](../deployment/android.md) or [iOS preparation](../deployment/ios.md). Native recipes require tools and projects that are not installed by these tutorials.
