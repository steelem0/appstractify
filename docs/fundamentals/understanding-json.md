# Understanding JSON through pages

JSON is a text format for structured data. It is not an object-oriented programming language and does not execute application code. Appstractify interprets the data using its existing components and services.

## Objects and properties

An object uses braces. This object has two properties, `type` and `text`:

```json component
{
  "type": "paragraph",
  "text": "Welcome to my application."
}
```

A property has a quoted name, a colon and a value. Commas separate properties. The `type` value selects an existing component; `text` supplies its content. Property names are case-sensitive: `text` and `Text` are different.

## Strings, numbers and booleans

Strings use double quotes. A heading rank is a number, so `level` is not quoted:

```json component
{
  "type": "heading",
  "level": 1,
  "text": "Welcome"
}
```

Booleans are the unquoted values `true` and `false`. For example, this is a deliberately disabled button:

```json component
{
  "type": "button",
  "text": "Visit information",
  "action": {
    "type": "navigate",
    "target": "/visit"
  },
  "disabled": true
}
```

JSON also has `null`, but the current content schemas generally require omission rather than `null` for an optional property. Leave out a title or icon you do not need. Do not use `null` unless a documented schema explicitly allows it.

## Arrays and collections

An array uses square brackets and keeps its order. This array contains two component objects:

```json components
[
  {
    "type": "heading",
    "level": 1,
    "text": "Welcome"
  },
  {
    "type": "paragraph",
    "text": "This is my first application."
  }
]
```

Place that array in a section's `components` property. A `sections` array instead contains slug strings, because it references other files:

```json data
{
  "sections": [
    "home",
    "collection",
    "about"
  ]
}
```

An array of strings and an array of objects are both arrays; the property determines which kind is expected. The first root section is the initial page.

## Nesting

A button's `action` is a nested object. A card's `children` is an array of nested component objects:

```json component
{
  "type": "card",
  "title": "A field observation",
  "children": [
    {
      "type": "paragraph",
      "text": "Compare the edges of two leaves."
    },
    {
      "type": "button",
      "text": "Read visit information",
      "action": {
        "type": "navigate",
        "target": "/visit"
      }
    }
  ]
}
```

The action and the card serve different purposes. An action describes behavior; a child component describes something to display. Keeping those responsibilities separate makes objects reusable.

## Required and optional properties

A heading requires `type` and `text`; `level` is optional and defaults to 2. A button requires an action. An informative image requires alternative text. The [component references](../components/README.md) state the complete rules, including shared properties.

A minimal object is useful for learning, but content quality still matters. A syntactically valid empty card has no useful content for a reader.

## Quotation marks, escapes and commas

This string contains a quotation mark and a newline escape:

```json component
{
  "type": "paragraph",
  "text": "A visitor asked, \"What do you notice?\"\nTake a closer look."
}
```

Write `\"` inside a JSON string to represent a literal double quote, and `\\` for a literal backslash. A newline escape does not create a second paragraph in ordinary HTML flow; use another paragraph component for a new paragraph. [Localized language objects](../localization/localization-syntax.md#json-escaping) use the same JSON escaping; there is no second expression parser.

Common syntax mistakes include single quotes around JSON property names, comments, a missing comma between objects, and a trailing comma after the last property:

```json invalid-json
{"type":"paragraph","text":"A trailing comma is invalid",}
```

Corrected:

```json component
{
  "type": "paragraph",
  "text": "A trailing comma is invalid"
}
```

Use the editor's JSON diagnostics, then `npm run docs:check` and the application diagnostics. Learn how to build larger structures in [nesting and composition](nesting-and-composition.md).
