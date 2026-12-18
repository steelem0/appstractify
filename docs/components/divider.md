# Divider

Use a divider to separate adjacent topics when a semantic thematic break is useful.

[All components](README.md) · [Shared properties](../reference/component-reference.md)

## Minimal example

```json component
{
  "type": "divider"
}
```

## Rendered result

A native horizontal rule separates content. Its neutral style comes from the shared theme; it is not a heading.

![The running museum example showing headings, paragraphs, destination cards and composed content](../assets/museum-desktop.png)

This shared screenshot shows the complete tutorial’s composition; the minimal definition above may render only one part of it.

## Property reference

| Property | Type | Required | Default | Accepted values | Description |
| --- | --- | --- | --- | --- | --- |
| `type` | string | Yes | None | `divider` | Selects this registered content component. |
| `id` | string | No | Position in its sibling array | Letter first, then letters, digits, `_` or `-` | Stable rendering identity, unique among siblings. Does not create an HTML id or URL fragment. |
| `ariaLabel` | localized text | No | Visible content/native semantics | Non-empty string | Optional accessibility label. Its effect is described below; include the visible label text when naming an interactive control. |

## Common examples

```json components
[
  {
    "type": "paragraph",
    "text": "End of the route description."
  },
  {
    "type": "divider"
  },
  {
    "type": "heading",
    "level": 2,
    "text": "Visitor resources"
  }
]
```

## Advanced examples

```json component
{
  "type": "container",
  "children": [
    {
      "type": "paragraph",
      "text": "Observation notes."
    },
    {
      "type": "divider",
      "id": "notes-end",
      "ariaLabel": {
        "en": "End of observation notes",
        "fr": "Fin des notes d’observation"
      }
    },
    {
      "type": "paragraph",
      "text": "Continue with the next topic."
    }
  ]
}
```
## Localization

Only `ariaLabel` can contain localized text. The component has no visible text property.

## Accessibility

A native hr exposes separation semantics. A label is optional and should be used sparingly. Do not rely on a line or color to convey a warning; state important information in text.

## Common mistakes

**A divider cannot display a title:**

```json invalid-component
{
  "type": "divider",
  "text": "Next topic"
}
```
Use separate components:

```json components
[
  {
    "type": "divider"
  },
  {
    "type": "heading",
    "level": 2,
    "text": "Next topic"
  }
]
```
There is no per-divider color, thickness or orientation option.

## Related components

[Heading](heading.md), [paragraph](paragraph.md), [container](container.md).
