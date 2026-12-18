# Presentation through JSON

Choose supported presentation properties instead of adding HTML or CSS fields to content. Each component has its own contract; a property accepted on one type does not become available everywhere.

## Buttons

Color is a palette name, not a hex value. Fill is solid, outline or clear. Size is small, default or large. Expand can be block/full; shape can be round. A single icon can appear at logical start or end. Disabled is a literal boolean, not an expression.

```json component
{
  "type": "button",
  "text": "Read visit information",
  "action": {
    "type": "navigate",
    "target": "/visit"
  },
  "color": "secondary",
  "fill": "outline",
  "size": "large",
  "expand": "block",
  "shape": "round",
  "icon": "arrow-forward-outline",
  "iconPosition": "end"
}
```

These properties affect appearance while the action determines behavior. Review custom choices at large text sizes and in every control state. The [button reference](../components/button.md) lists defaults and accepted values.

## Cards, groups and images

A card accepts a visual title and nested components; it has no JSON color, size, padding or image field. Put an image component in children to show a figure. A container groups content without a card border and has no generic grid/flex controls. Headings use semantic ranks, not a size property.

Images scale responsively; the content image viewer has its own web controls. Section image metadata is a decorative preview rather than a content-image definition.

## Navigation layouts and icons

```json component
{
  "type": "section-menu",
  "source": "root",
  "layout": "grid",
  "showIcons": true,
  "showDescriptions": true
}
```

Cards/grid adapt to Ionic viewport breakpoints; list uses Ionic rows. The desktop drawer becomes persistent at 992 CSS pixels. Readers can still scroll/reflow content on narrow phones or with enlarged text. Icon names come from the [installed Ionicons reference](../reference/supported-icons.md); missing/unknown valid names use a folder fallback.

## Unsupported customization

Do not add `style`, `class`, `css`, `theme`, arbitrary colors, HTML templates or framework expressions to JSON. Such fields fail structural validation. Global theme changes belong to a developer workflow; a visual authoring Studio and JSON theme configuration remain planned.
