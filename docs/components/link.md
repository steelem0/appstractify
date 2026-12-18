# Link

Use a hyperlink to take the reader to another section or an external resource.

[All components](README.md) · [Shared properties](../reference/component-reference.md)

## Minimal example

```json component
{
  "type": "link",
  "text": "Read visit information",
  "action": {
    "type": "navigate",
    "target": "/visit"
  }
}
```

## Rendered result

A real hyperlink with a destination is displayed. Internal links use the router; external links use a new browsing context with noopener/noreferrer protection.

![The running museum example showing headings, paragraphs, destination cards and composed content](../assets/museum-desktop.png)

This shared screenshot shows the complete tutorial’s composition; the minimal definition above may render only one part of it.

## Property reference

| Property | Type | Required | Default | Accepted values | Description |
| --- | --- | --- | --- | --- | --- |
| `type` | string | Yes | None | `link` | Selects this registered content component. |
| `id` | string | No | Position in its sibling array | Letter first, then letters, digits, `_` or `-` | Stable rendering identity, unique among siblings. Does not create an HTML id or URL fragment. |
| `ariaLabel` | localized text | No | Visible content/native semantics | Non-empty string | Optional accessibility label. Its effect is described below; include the visible label text when naming an interactive control. |
| `text` | localized text | Yes | None | Non-empty string | Visible link text. |
| `action` | action object | Yes | None | navigate or external | Destination behavior shared with buttons and linked fragments. |

## Common examples

```json component
{
  "type": "link",
  "text": "Read the collection guide",
  "action": {
    "type": "navigate",
    "target": "/collection"
  }
}
```

```json component
{
  "type": "link",
  "text": "Open the example resource website",
  "action": {
    "type": "external",
    "target": "https://example.org/"
  }
}
```

## Advanced examples

```json component
{
  "type": "paragraph",
  "sentences": [
    {
      "fragments": [
        {
          "text": "Read the "
        },
        {
          "text": "visitor resources",
          "action": {
            "type": "navigate",
            "target": "/resources"
          },
          "ariaLabel": "Visitor resources"
        },
        {
          "text": " before arriving."
        }
      ]
    }
  ]
}
```
Use fragments for an inline hyperlink; a standalone link component is presented as its own block. Modified clicks keep browser link behavior.

## Localization

External target URLs can be language maps and update href/hreflang reactively. Internal routes stay fixed. See [localized destinations](../localization/localized-assets-and-urls.md).

Localize `text` and `ariaLabel`. The destination stays identical in both languages because the framework translates the content at the same route.

## Accessibility

Native anchors support keyboard focus, Enter, copying the destination and browser navigation conventions. Prefer “Read the collection guide” to “Click here.” The accessibility label should include the visible words. Invalid destinations become readable text with an unavailable notice and diagnostics rather than an unsafe hyperlink.

## Common mistakes

**The target belongs inside an action:**

```json invalid-component
{
  "type": "link",
  "text": "Visit information",
  "target": "/visit"
}
```
Corrected:

```json component
{
  "type": "link",
  "text": "Visit information",
  "action": {
    "type": "navigate",
    "target": "/visit"
  }
}
```
A `javascript:` or `mailto:` external target is not supported. Adding a top-level `href`, `target`, `color` or `icon` property is also invalid.

## Related components

[Button](button.md), [paragraph](paragraph.md), [navigate action](../reference/actions/navigate.md), [external action](../reference/actions/external.md).
