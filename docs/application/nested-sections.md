# Nested sections and routes

The directory tree and the reference tree work together. Neither one alone is enough.

```text
sections/
├── home.json
├── collection.json
├── collection/
│   ├── garden.json
│   ├── objects.json
│   └── objects/
│       └── materials.json
└── about.json
```

App.json lists `home`, `collection`, `about`. Collection's file lists child names without repeating the parent:

```json file=examples/nested-hierarchy/sections/collection.json
{
  "title": "Collection",
  "sections": [
    "garden",
    "objects"
  ]
}
```

Objects lists its own immediate child:

```json file=examples/nested-hierarchy/sections/collection/objects.json
{
  "title": "Objects",
  "sections": [
    "materials"
  ]
}
```

For this directory example, create each named file. Expected paths are `/home`, `/collection`, `/collection/garden`, `/collection/objects`, `/collection/objects/materials`, `/about`. Every file is supplied in the checked `docs/examples/nested-hierarchy/` application. A smaller version is explained in the [navigation tutorial](../tutorials/building-a-navigation-menu.md).

## Rules at every level

References are slugs, never `collection/garden`, `garden.json`, `../garden`, or absolute filesystem paths. Resolution is relative to the current parent: the child of `/collection/objects` is loaded from `sections/collection/objects/materials.json`.

Ordering comes from arrays rather than alphabetic directory order. Duplicate sibling references are diagnosed and skipped; the same slug under different parents is allowed because its canonical path differs. There is no configured nesting-depth property. Keep the hierarchy understandable even though recursive loading supports more levels.

## A common mistake

Invalid parent reference:

```json invalid-section
{
  "sections": [
    "collection/garden"
  ]
}
```

Correct parent reference:

```json section
{
  "sections": [
    "garden"
  ]
}
```

Also put the child file in the matching `collection/` directory. Run `npm run docs:check`, reload `/collection/garden`, and check both the drawer branch and the parent's child menu.

Do not embed a whole section definition as a card child. A card's children are components; section hierarchy belongs in section references. See [composition](../fundamentals/nesting-and-composition.md).
