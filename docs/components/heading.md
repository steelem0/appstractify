# Heading

Use headings to give a page a navigable document outline, not merely to make text larger.

[All components](README.md) · [Shared properties](../reference/component-reference.md)

## Minimal example

```json component
{
  "type": "heading",
  "text": "Identify the object"
}
```

## Rendered result

A semantic heading is shown. Omitting `level` creates a level-2 heading. At section level, the framework separately generates a level-1 title if you have not supplied one directly in `components`.

![The running museum example showing headings, paragraphs, destination cards and composed content](../assets/museum-desktop.png)

This shared screenshot shows the complete tutorial’s composition; the minimal definition above may render only one part of it.

## Property reference

| Property | Type | Required | Default | Accepted values | Description |
| --- | --- | --- | --- | --- | --- |
| `type` | string | Yes | None | `heading` | Selects this registered content component. |
| `id` | string | No | Position in its sibling array | Letter first, then letters, digits, `_` or `-` | Stable rendering identity, unique among siblings. Does not create an HTML id or URL fragment. |
| `ariaLabel` | localized text | No | Visible content/native semantics | Non-empty string | Optional accessibility label. Its effect is described below; include the visible label text when naming an interactive control. |
| `text` | localized text | Yes | None | Non-empty string | The heading content; HTML is treated as text. |
| `level` | integer | No | 2 | 1, 2, 3, 4, 5, 6 | Semantic rank. Choose it to reflect structure, not visual preference. |

## Common examples

```json component
{
  "type": "heading",
  "level": 1,
  "text": "Explore the collection"
}
```
Use a direct level-1 heading for the page and level-2 headings for its main topics.

## Advanced examples

```json component
{
  "type": "card",
  "title": "Observation notes",
  "children": [
    {
      "type": "heading",
      "level": 2,
      "text": "Leaf edges"
    },
    {
      "type": "paragraph",
      "text": "Compare smooth and toothed edges."
    }
  ]
}
```

## Localization

Localize `text` and, when necessary, `ariaLabel`. Section `title` is a separate localized navigation label. 

```json component
{
  "type": "heading",
  "level": 1,
  "text": {
    "en": "Welcome",
    "fr": "Bienvenue"
  }
}
```
## Accessibility

The view renders native h1–h6 elements. A direct level-1 component prevents an automatic page heading. A level-1 heading nested inside a card does not: it can result in two page headings. Keep one direct level-1 heading and increase ranks by one step at a time. `ariaLabel` overrides the accessible heading name; usually the visible text is sufficient.

## Common mistakes

**Invalid rank:**

```json invalid-component
{
  "type": "heading",
  "level": 7,
  "text": "Too deep"
}
```
Use a supported rank instead:

```json component
{
  "type": "heading",
  "level": 2,
  "text": "Details"
}
```
A level of `"2"` is also invalid because it is a string. Do not insert headings just to style a card title.

## Related components

[Paragraph](paragraph.md), [card](card.md), [accessible headings](../accessibility/accessible-content.md#headings).
