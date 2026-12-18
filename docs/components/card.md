# Card

Use a card to frame related content, such as a field observation, learning prompt or visitor note.

[All components](README.md) · [Shared properties](../reference/component-reference.md)

## Minimal example

```json component
{
  "type": "card"
}
```

## Rendered result

A bordered Ionic card is shown. The minimal card is empty; add children before publishing. A title is a visual label, not an implicit heading.

![The running museum example showing headings, paragraphs, destination cards and composed content](../assets/museum-desktop.png)

This shared screenshot shows the complete tutorial’s composition; the minimal definition above may render only one part of it.

## Property reference

| Property | Type | Required | Default | Accepted values | Description |
| --- | --- | --- | --- | --- | --- |
| `type` | string | Yes | None | `card` | Selects this registered content component. |
| `id` | string | No | Position in its sibling array | Letter first, then letters, digits, `_` or `-` | Stable rendering identity, unique among siblings. Does not create an HTML id or URL fragment. |
| `ariaLabel` | localized text | No | Visible content/native semantics | Non-empty string | Optional accessibility label. Its effect is described below; include the visible label text when naming an interactive control. |
| `title` | localized text | No | Omitted | Non-empty string | Optional visual card label. |
| `children` | array of components | No | Empty array | Registered component objects | Ordered nested content. Cards and containers may nest recursively. |

## Common examples

```json component
{
  "type": "card",
  "title": "Field observation",
  "children": [
    {
      "type": "paragraph",
      "text": "Describe what you see before naming it."
    }
  ]
}
```

## Advanced examples

```json component
{
  "type": "card",
  "title": "Prepare a visit",
  "children": [
    {
      "type": "heading",
      "level": 2,
      "text": "Plan a route"
    },
    {
      "type": "container",
      "children": [
        {
          "type": "paragraph",
          "text": "Begin with one room and leave time to look closely."
        },
        {
          "type": "button",
          "text": "Plan your visit",
          "action": {
            "type": "navigate",
            "target": "/visit"
          }
        }
      ]
    },
    {
      "type": "card",
      "title": "A question to keep",
      "children": [
        {
          "type": "paragraph",
          "text": "Which object would you describe to someone else?"
        }
      ]
    }
  ]
}
```

## Localization

Localize `title`, optional `ariaLabel`, and each child’s own text properties. Structural child arrays do not need translation.

## Accessibility

Use explicit heading components if the card introduces a topic in the document outline. `ariaLabel` is assigned to the Ionic card host; it does not turn the visual title into a heading or make the entire card an action. If you need a named group, consider a labeled container. Put a button/link inside an ordinary card, or use section-menu for fully clickable destinations.

## Common mistakes

**An unsupported card action:**

```json invalid-component
{
  "type": "card",
  "title": "Visit",
  "action": {
    "type": "navigate",
    "target": "/visit"
  }
}
```
Put the action on a child button:

```json component
{
  "type": "card",
  "title": "Visit",
  "children": [
    {
      "type": "button",
      "text": "Plan your visit",
      "action": {
        "type": "navigate",
        "target": "/visit"
      }
    }
  ]
}
```
There is no JSON `color`, `image`, `padding` or `layout` property on a card. Use an image child or supported nested components.

## Related components

[Container](container.md), [section menu](section-menu.md), [image](image.md), [button](button.md).
