# Sections

A section is a page with optional navigation metadata, content components and references to child sections. Top-level sections are listed in app.json; child sections are listed by their parent.

## Create a section

Create `src/assets/content/sections/collection.json`:

```json section
{
  "title": {
    "en": "Collection",
    "fr": "Collection"
  },
  "description": {
    "en": "Find a room and follow its stories.",
    "fr": "Découvrez une salle et ses histoires."
  },
  "icon": "albums-outline",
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
Then create `sections/collection/garden.json` and add `collection` to the app's root sections if it is not already there. The [nested-section guide](nested-sections.md) shows the exact directory/reference relationship.

## Slugs and titles

A slug uses lowercase letters/digits with optional single hyphens between groups, such as `field-notes` or `room-2`. It cannot start/end with a hyphen or contain spaces, uppercase letters, underscores, extensions, slashes, encoded characters, queries or dot segments.

`field-notes` resolves to `field-notes.json` and defaults to the label **Field Notes**. This label is not automatically translated; supply a localized `title` when needed. `title` controls the drawer, generated cards, header and automatic page heading. An explicit heading component has its own independent text.

## Metadata and content

`description` and `icon` provide shared navigation presentation. `image` is optional decorative artwork for section-menu cards/grid; list rows and the drawer use text/icons. The [section property table](../reference/section-properties.md) is the complete contract.

`components` is an ordered array of embedded component objects. `sections` is an ordered array of string references. Do not interchange them. Both arrays are optional and default to empty. An empty section object is structurally valid but creates an empty page with a generated heading; publish intentional content instead.

## Add a destination once

Add a slug to the appropriate `sections` array and create its file. Reload the app. The drawer changes automatically; existing section-menu components whose source includes the new section show it automatically. Change its title, description or icon in that one file to update both presentations.

A missing or invalid section retains a controlled unavailable route and diagnostics. Orphan files are not discovered as pages, though Angular's asset pipeline still copies them into a production build. Remove unused application assets before publication.

Section image metadata accepts a shared local path or configured language map. Titles, descriptions and images update reactively without duplicating the section hierarchy. See [localized assets](../localization/localized-assets-and-urls.md).
