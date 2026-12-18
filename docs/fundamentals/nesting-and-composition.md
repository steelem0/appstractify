# Nesting and composition

Composition means making a larger thing from smaller parts. A section contains components. A card can contain paragraphs and another card. A paragraph can contain sentences, and a sentence can contain fragments.

## A component tree

```json component
{
  "type": "container",
  "ariaLabel": "Field notes",
  "children": [
    {
      "type": "card",
      "title": "Leaf shapes",
      "children": [
        {
          "type": "heading",
          "level": 2,
          "text": "Observe carefully"
        },
        {
          "type": "paragraph",
          "text": "Describe the outline before comparing details."
        },
        {
          "type": "card",
          "title": "A useful question",
          "children": [
            {
              "type": "paragraph",
              "text": "Which edges are smooth, and which are toothed?"
            }
          ]
        }
      ]
    }
  ]
}
```

Read from the outside inward: the container groups a card; that card contains a heading, paragraph and another card; the inner card contains a paragraph. The same card contract is reused at two depths. Rendering that repeating structure is recursion.

You can rearrange or replace children without changing the containing component's implementation. However, only `card` and `container` accept content `children` in the current built-in library. A heading cannot contain child paragraphs.

## A section tree

Sections compose by reference, not by embedding another section object in `components`. A `sections` array contains child slugs, while the corresponding files live in a directory named after the parent. See [nested sections](../application/nested-sections.md).

## A text tree

A paragraph has either simple `text` or a `sentences` array. Each sentence has either `text` or a `fragments` array. A fragment ends the text hierarchy: it has text and optional formatting/action properties; it cannot contain another fragment array. See the [paragraph guide](../components/paragraph.md).

## Identities and order

Children appear in array order. Optional `id` values identify component instances among siblings; they are not links to pages. Repeating an id inside different cards is allowed, but repeating it twice inside the same child array is diagnosed. Structural composition, not inheritance, is the authoring mechanism. These ideas prepare you for object modelling without requiring a programming language.
