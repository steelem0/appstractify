# Section menu

Generate navigation destinations from existing section metadata. Use it on a landing page, below a section introduction, or inside a card/container.

[All components](README.md) · [Shared properties](../reference/component-reference.md)

## Minimal example

```json component
{
  "type": "section-menu"
}
```

## Rendered result

The current section’s immediate children are displayed as cards. If it has no children, a localized empty-state message is shown. Use source root for a landing page’s top-level menu.

![The running museum example showing headings, paragraphs, destination cards and composed content](../assets/museum-desktop.png)

This shared screenshot shows the complete tutorial’s composition; the minimal definition above may render only one part of it.

## Property reference

| Property | Type | Required | Default | Accepted values | Description |
| --- | --- | --- | --- | --- | --- |
| `type` | string | Yes | None | `section-menu` | Selects this registered content component. |
| `id` | string | No | Position in its sibling array | Letter first, then letters, digits, `_` or `-` | Stable rendering identity, unique among siblings. Does not create an HTML id or URL fragment. |
| `ariaLabel` | localized text | No | Visible content/native semantics | Non-empty string | Optional accessibility label. Its effect is described below; include the visible label text when naming an interactive control. |
| `source` | string | No | children | root, children | Selects top-level sections or the owning section’s immediate children. |
| `layout` | string | No | cards | cards, grid, list | Responsive destination presentation. |
| `showIcons` | boolean | No | true | true, false | Shows section glyphs. The card navigation arrow still appears when this is false. |
| `showDescriptions` | boolean | No | true | true, false | Displays a section’s optional localized description. |

## Common examples

```json component
{
  "type": "section-menu",
  "source": "root",
  "layout": "cards"
}
```

```json component
{
  "type": "section-menu",
  "source": "children",
  "layout": "list",
  "showDescriptions": false
}
```

## Advanced examples

```json component
{
  "type": "card",
  "title": {
    "en": "Choose a destination",
    "fr": "Choisir une destination"
  },
  "children": [
    {
      "type": "paragraph",
      "text": "These destinations come from the section tree."
    },
    {
      "type": "section-menu",
      "source": "root",
      "layout": "grid",
      "showIcons": true,
      "showDescriptions": true,
      "ariaLabel": {
        "en": "Museum destinations",
        "fr": "Destinations du musée"
      }
    }
  ]
}
```
The owning section path is retained through nested content and Ionic's cached pages. A menu does not start using a different page's children simply because another page becomes active. Root menus exclude their owning section; child menus already list only immediate children.

Cards use one column below 768 CSS pixels and two from that breakpoint. Grid uses one below 576, two from 576 and three from 768. The list layout uses Ionic rows. Metadata images decorate cards/grid with a cropped preview; list rows use text and optional icons. Missing artwork is omitted while the destination remains usable. The image preview is not the interactive image viewer.

## Localization

The menu resolves language-specific section images as well as titles and descriptions from section definitions, plus its own optional `ariaLabel`. Default landmark and empty-state labels switch languages automatically, including configured UI translations. The menu object does not duplicate translated destination strings.

## Accessibility

Destinations have actual link semantics and names derived from their section titles. Icons, arrows and preview images are decorative. Provide informative descriptions and clear section names. The component creates a navigation landmark; give multiple menus distinguishable `ariaLabel` values when necessary. Every entire card is already a link, so do not add nested buttons or links to its presentation.

## Common mistakes

**There is no separate items configuration:**

```json invalid-component
{
  "type": "section-menu",
  "items": [
    "visit"
  ]
}
```
Use the existing tree:

```json component
{
  "type": "section-menu",
  "source": "root",
  "layout": "cards"
}
```
To add a destination, edit app.sections or a parent section.sections and create the referenced file. The component does not accept children, a custom action, arbitrary filters, or remote menu sources.

## Related components

[Navigation](../application/navigation.md), [section properties](../reference/section-properties.md), [card](card.md), [navigation tutorial](../tutorials/building-a-navigation-menu.md).
