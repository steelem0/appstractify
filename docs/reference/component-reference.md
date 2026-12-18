# Shared component reference

Every registered component has an individual [component guide](../components/README.md). Definitions are strict objects: unsupported properties are errors rather than silently applied CSS or HTML.

## Shared properties

| Property | Meaning |
| --- | --- |
| `type` | Required, exact registered type such as heading or section-menu |
| `id` | Optional stable identity, beginning with a letter, followed by letters, digits, underscores or hyphens; unique among siblings |
| `ariaLabel` | Optional non-empty localized accessibility label; use only where needed and preserve visible wording |

An id is used for renderer tracking. It is not an HTML anchor, fragment destination or section slug. If omitted, the node's position is used. Child components with duplicate ids in different containers are independent; duplicate ids in one sibling array are diagnosed.

## Component contracts

| Type | Required content | Composition | Reference |
| --- | --- | --- | --- |
| heading | text | No children | [Heading](../components/heading.md) |
| paragraph | Exactly text or sentences | Sentence text or fragments | [Paragraph](../components/paragraph.md) |
| card | No additional required field | Optional children | [Card](../components/card.md) |
| container | No additional required field | Optional children | [Container](../components/container.md) |
| button | text, action | No children | [Button](../components/button.md) |
| link | text, action | No children | [Link](../components/link.md) |
| image | src and informative alt | No children | [Image](../components/image.md) |
| divider | No additional required field | No children | [Divider](../components/divider.md) |
| section-menu | No additional required field | Generated destinations, no children | [Section menu](../components/section-menu.md) |

Shared schema acceptance does not mean every accessibility label creates the same semantics. A container gets a named group; an image's decorative label is ignored; a linked fragment uses a label only with an action. Read the guide for the target element. Do not use accessibility labels to hide a confusing visible label.

All localized text properties accept shared strings or configured language maps. Use [the shared reference](localization-properties.md) for aliases, validation, fallback and control labels. Image assets and external URLs use that same envelope; internal routes, ids, icons and presentation values remain structural.
