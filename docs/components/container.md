# Container

Use a container to keep a related collection of components together without adding a card border.

[All components](README.md) · [Shared properties](../reference/component-reference.md)

## Minimal example

```json component
{
  "type": "container"
}
```

## Rendered result

An ordinary block container is shown. Without children it has no useful visible content. With `ariaLabel` it becomes a named group.

![The running museum example showing headings, paragraphs, destination cards and composed content](../assets/museum-desktop.png)

This shared screenshot shows the complete tutorial’s composition; the minimal definition above may render only one part of it.

## Property reference

| Property | Type | Required | Default | Accepted values | Description |
| --- | --- | --- | --- | --- | --- |
| `type` | string | Yes | None | `container` | Selects this registered content component. |
| `id` | string | No | Position in its sibling array | Letter first, then letters, digits, `_` or `-` | Stable rendering identity, unique among siblings. Does not create an HTML id or URL fragment. |
| `ariaLabel` | localized text | No | Visible content/native semantics | Non-empty string | Optional accessibility label. Its effect is described below; include the visible label text when naming an interactive control. |
| `children` | array of components | No | Empty array | Registered component objects | Ordered content; nesting can continue through cards or containers. |

## Common examples

```json component
{
  "type": "container",
  "children": [
    {
      "type": "heading",
      "level": 2,
      "text": "Before the walk"
    },
    {
      "type": "paragraph",
      "text": "Read the route notes and choose a starting point."
    }
  ]
}
```

## Advanced examples

```json component
{
  "type": "container",
  "ariaLabel": {
    "en": "Collection destinations",
    "fr": "Destinations de la collection"
  },
  "children": [
    {
      "type": "paragraph",
      "text": "Choose a section to continue."
    },
    {
      "type": "section-menu",
      "source": "root",
      "layout": "grid"
    }
  ]
}
```
## Localization

Localize `ariaLabel` when using it and each child’s relevant text fields. The container does not translate or duplicate structural data.

## Accessibility

The renderer adds `role="group"` only when a label is supplied. Label meaningful groups, not every small wrapper, to avoid excessive announcements. Reading order follows the child array. A container does not create headings or navigation by itself.

## Common mistakes

**A generic grid is not implemented:**

```json invalid-component
{
  "type": "container",
  "layout": "grid",
  "children": []
}
```
A plain collection uses children:

```json component
{
  "type": "container",
  "children": [
    {
      "type": "paragraph",
      "text": "One piece of content."
    },
    {
      "type": "paragraph",
      "text": "A second piece."
    }
  ]
}
```
For a grid of navigation destinations, put a section-menu with `layout: "grid"` inside the container. Arbitrary columns, inline styles and conditional rendering are not supported.

## Related components

[Card](card.md), [section menu](section-menu.md), [composition](../fundamentals/nesting-and-composition.md).
