# Image

Use an image for project-controlled illustrations, photographs or diagrams. Decide whether it conveys information before writing its definition.

[All components](README.md) · [Shared properties](../reference/component-reference.md)

## Minimal example

```json component
{
  "type": "image",
  "src": "images/venue-plan.svg",
  "alt": "Three rooms labeled A, B and C are connected from left to right."
}
```

## Rendered result

The image scales to the reading width without changing its aspect ratio. Informative images normally activate a full-screen web dialog with zoom controls.

![The running Visit section with an informative room-plan image and caption](../assets/museum-image.png)

## Property reference

| Property | Type | Required | Default | Accepted values | Description |
| --- | --- | --- | --- | --- | --- |
| `type` | string | Yes | None | `image` | Selects this registered content component. |
| `id` | string | No | Position in its sibling array | Letter first, then letters, digits, `_` or `-` | Stable rendering identity, unique among siblings. Does not create an HTML id or URL fragment. |
| `ariaLabel` | localized text | No | Visible content/native semantics | Non-empty string | Optional accessibility label. Its effect is described below; include the visible label text when naming an interactive control. |
| `src` | localized asset | Yes | None | Local images/ path | Path relative to assets/content, validated by the asset resolver. |
| `fullSrc` | localized asset | No | Resolved src | Same safe image paths as src | Optional larger/detailed informative-image viewer source; forbidden for decoration. |
| `alt` | localized text | Yes for informative images | Empty only for decoration | Non-empty informative text; empty for decorative images | Equivalent description of the image’s purpose. |
| `decorative` | boolean | No | false | true, false | An explicitly decorative image is hidden from assistive technology and is not interactive. |
| `zoom` | boolean | No | true for informative images | true, false; only false for decoration | Controls the web viewer; not a native plugin. |
| `caption` | localized text | No | Omitted | Non-empty string | Visible figure caption, including when the image cannot load. |

## Common examples

```json component
{
  "type": "image",
  "src": "images/venue-plan.svg",
  "alt": "Three rooms labeled A, B and C are connected from left to right.",
  "caption": "Schematic example plan.",
  "zoom": false
}
```

```json component
{
  "type": "image",
  "src": "images/museum-mark.svg",
  "decorative": true,
  "alt": ""
}
```

## Advanced examples

```json component
{
  "type": "card",
  "title": "Getting around",
  "children": [
    {
      "type": "image",
      "src": "images/venue-plan.svg",
      "alt": {
        "en": "Three rooms labeled A, B and C are connected from left to right.",
        "fr": "Trois salles nommées A, B et C sont reliées de gauche à droite."
      },
      "caption": {
        "en": "An illustrative room plan.",
        "fr": "Un plan illustratif des salles."
      }
    },
    {
      "type": "paragraph",
      "text": "Room A leads to room B, then room C."
    }
  ]
}
```
## Localization

Use shared strings or language maps for `src`, optional `fullSrc`, informative `alt`, caption and a custom ariaLabel when needed. Asset and description variants stay in the same language. A decorative alt must remain an empty string.

See [localized assets and URLs](../localization/localized-assets-and-urls.md) for complete source maps, bundle fallback and viewer language changes. The viewer closes on a language change; reopening uses the new variant.

## Accessibility

An informative image uses alt text and a named viewer trigger. The web dialog provides Close, Zoom in, Zoom out, keyboard scrolling and Escape dismissal, and returns focus to the trigger. Zoom ranges from 100% to 400% in 50% steps; this is a scrollable browser viewer, not a native pinch-zoom plugin. With `zoom: false`, only the image is shown. `ariaLabel` can override the viewer trigger name or non-decorative image name; usually rely on meaningful alt text. Decorative `ariaLabel` is ignored. A caption remains visible text and does not replace alt. Missing images show a localized unavailable message and IMAGE-LOAD warning.

## Common mistakes

**An informative image needs alt:**

```json invalid-component
{
  "type": "image",
  "src": "images/venue-plan.svg"
}
```
Corrected:

```json component
{
  "type": "image",
  "src": "images/venue-plan.svg",
  "alt": "Three connected rooms labeled A, B and C."
}
```
Remote paths, encoded traversal, spaces, extra dots in filenames, and unsupported extensions are rejected. Do not write “image” as a description or put essential instructions only in a caption.

## Related components

[Assets](../application/assets.md), [card](card.md), [accessible images](../accessibility/accessible-content.md#images), [platform limitations](../reference/implementation-status.md).
