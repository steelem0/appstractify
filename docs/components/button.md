# Button

Use a button to perform an action. Use a link when the content is naturally a hyperlink in a passage or list.

[All components](README.md) · [Shared properties](../reference/component-reference.md)

## Minimal example

```json component
{
  "type": "button",
  "text": "Open visit information",
  "action": {
    "type": "navigate",
    "target": "/visit"
  }
}
```

## Rendered result

An Ionic button displays the label and executes the shared action when activated. Invalid destinations disable the button and show a destination-unavailable message.

![The running museum example showing headings, paragraphs, destination cards and composed content](../assets/museum-desktop.png)

This shared screenshot shows the complete tutorial’s composition; the minimal definition above may render only one part of it.

## Property reference

| Property | Type | Required | Default | Accepted values | Description |
| --- | --- | --- | --- | --- | --- |
| `type` | string | Yes | None | `button` | Selects this registered content component. |
| `id` | string | No | Position in its sibling array | Letter first, then letters, digits, `_` or `-` | Stable rendering identity, unique among siblings. Does not create an HTML id or URL fragment. |
| `ariaLabel` | localized text | No | Visible content/native semantics | Non-empty string | Optional accessibility label. Its effect is described below; include the visible label text when naming an interactive control. |
| `text` | localized text | Yes | None | Non-empty string | Visible button label. |
| `action` | action object | Yes | None | navigate or external | Behavior; see the action reference. |
| `color` | string | No | primary | primary, secondary, tertiary, success, warning, danger, light, medium, dark | Ionic palette role. |
| `fill` | string | No | solid | solid, outline, clear | Filled, outlined or clear presentation. |
| `size` | string | No | default | small, default, large | Ionic size option. |
| `expand` | string | No | Natural width | block, full | Requests full-width layout; omitted uses the normal inline presentation. |
| `shape` | string | No | Framework/Ionic default corners | round | Requests a rounded Ionic shape. |
| `icon` | string | No | Omitted | Installed Ionicons name | One decorative icon. Unknown valid names use the folder fallback. |
| `iconPosition` | string | No | start | start, end | Logical leading/trailing position of that icon. |
| `disabled` | boolean | No | false | true, false | Explicitly disables interaction; no conditional expression support. |

## Common examples

```json component
{
  "type": "button",
  "text": "Plan your visit",
  "action": {
    "type": "navigate",
    "target": "/visit"
  },
  "fill": "outline",
  "expand": "block",
  "icon": "arrow-forward-outline",
  "iconPosition": "end"
}
```

```json component
{
  "type": "button",
  "text": "Open an external resource",
  "action": {
    "type": "external",
    "target": "https://example.org/"
  },
  "color": "secondary",
  "size": "large"
}
```

## Advanced examples

```json component
{
  "type": "card",
  "title": "A learning activity",
  "children": [
    {
      "type": "paragraph",
      "text": "Read the instructions before continuing."
    },
    {
      "type": "button",
      "text": "Continue to the collection",
      "action": {
        "type": "navigate",
        "target": "/collection"
      },
      "color": "primary",
      "shape": "round",
      "icon": "book-outline",
      "iconPosition": "start"
    },
    {
      "type": "button",
      "text": "Activity not available",
      "action": {
        "type": "navigate",
        "target": "/visit"
      },
      "disabled": true
    }
  ]
}
```

## Localization

Localize `text` and optional `ariaLabel`. Internal target paths, action types, icon names and presentation enums remain fixed. External action targets can be language maps; see [localized URLs](../localization/localized-assets-and-urls.md). 

```json component
{
  "type": "button",
  "text": {
    "en": "Plan your visit",
    "fr": "Préparer votre visite"
  },
  "action": {
    "type": "navigate",
    "target": "/visit"
  }
}
```
## Accessibility

Ionic supplies native button behavior, keyboard activation and disabled state. The label must name the action; keep visible words in any custom accessibility label. Icons are decorative and never replace the required text. An external action uses the platform opener; the current web opener requests a new tab/window. Do not depend on color alone to distinguish important choices.

## Common mistakes

**A string is not a boolean:**

```json invalid-component
{
  "type": "button",
  "text": "Unavailable",
  "action": {
    "type": "navigate",
    "target": "/visit"
  },
  "disabled": "true"
}
```
Use the boolean value:

```json component
{
  "type": "button",
  "text": "Unavailable",
  "action": {
    "type": "navigate",
    "target": "/visit"
  },
  "disabled": true
}
```
Unsupported colors such as `blue`, extra click-handler properties and arbitrary JavaScript actions are rejected. Use a documented palette name and action.

## Related components

[Link](link.md), [actions](../reference/action-reference.md), [presentation options](../styling/component-presentation.md).
