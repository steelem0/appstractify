# Component library

A component is an object placed in a section's `components` array, or in a card/container's `children`. Its `type` chooses the registered renderer. Only the following types are implemented.

| Category | Components |
| --- | --- |
| Typography | [Heading](heading.md), [paragraph, sentences and fragments](paragraph.md) |
| Layout and containers | [Card](card.md), [container](container.md), [divider](divider.md) |
| Navigation and interaction | [Button](button.md), [link](link.md), [section menu](section-menu.md) |
| Media | [Image](image.md) |

Each guide includes a minimum object, visible result, complete property table, practical/advanced examples, localization, accessibility and correction examples. The [shared reference](../reference/component-reference.md) explains identity and labeling. All snippets use the [complete museum example](../examples/complete-app/app.json) as their default route/asset context unless a complete tutorial file is identified.

There are no registered sentence, fragment, icon, table, list, accordion, form or PDF content components. Sentences/fragments are parts of a paragraph; icons are properties; a section-menu list is only navigation. See [planned capabilities](../roadmap.md).
