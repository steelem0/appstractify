# Paragraph, sentences and fragments

Use a paragraph for a continuous passage of text. Start with simple text, then introduce sentences or fragments only where they add useful structure.

[All components](README.md) · [Shared properties](../reference/component-reference.md)

## Minimal example

```json component
{
  "type": "paragraph",
  "text": "Welcome to the field guide."
}
```

## Rendered result

A native paragraph is shown. Text, including HTML-looking strings, is escaped rather than inserted as markup.

![The running museum example showing headings, paragraphs, destination cards and composed content](../assets/museum-desktop.png)

This shared screenshot shows the complete tutorial’s composition; the minimal definition above may render only one part of it.

## Property reference

| Property | Type | Required | Default | Accepted values | Description |
| --- | --- | --- | --- | --- | --- |
| `type` | string | Yes | None | `paragraph` | Selects this registered content component. |
| `id` | string | No | Position in its sibling array | Letter first, then letters, digits, `_` or `-` | Stable rendering identity, unique among siblings. Does not create an HTML id or URL fragment. |
| `ariaLabel` | localized text | No | Visible content/native semantics | Non-empty string | Optional accessibility label. Its effect is described below; include the visible label text when naming an interactive control. |
| `text` | localized text | Either text or sentences | None | Non-empty string | Simple content. Cannot be combined with sentences. |
| `sentences` | array of sentence objects | Either text or sentences | None | At least one sentence | Structured text. Every sentence uses text or fragments, never both. |

## Common examples

```json component
{
  "type": "paragraph",
  "text": "Earth is our home."
}
```
Use a second paragraph component for a new paragraph; a newline in a string is not a paragraph boundary.

```json component
{
  "type": "paragraph",
  "sentences": [
    {
      "text": "Earth is our home."
    },
    {
      "text": "We must protect it.",
      "bold": true
    }
  ]
}
```

## Advanced examples

### Choose the smallest structure that works

- Use `text` for a whole unformatted paragraph.
- Use sentence objects when a whole sentence needs formatting or a separate localized value.
- Use fragments when formatting or a hyperlink applies to only part of a sentence.

```json component
{
  "type": "paragraph",
  "sentences": [
    {
      "fragments": [
        {
          "text": "Our planet is called "
        },
        {
          "text": "Earth",
          "bold": true
        },
        {
          "text": "."
        }
      ]
    },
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
          }
        },
        {
          "text": "."
        }
      ]
    }
  ]
}
```

### Formatting and nesting limits

Sentences and fragments accept `bold`, `italic`, `underline`, `strikethrough`, `superscript`, and `subscript`. All default to false. Several can be true, except superscript and subscript cannot both be true on the same part. Formatting on a sentence wraps its fragments; `bold: false` on a fragment does not cancel a bold parent sentence.

```json component
{
  "type": "paragraph",
  "sentences": [
    {
      "bold": true,
      "fragments": [
        {
          "text": "A careful "
        },
        {
          "text": "observation",
          "italic": true
        },
        {
          "text": "."
        }
      ]
    },
    {
      "fragments": [
        {
          "text": "Water: H"
        },
        {
          "text": "2",
          "subscript": true
        },
        {
          "text": "O. Area: km"
        },
        {
          "text": "2",
          "superscript": true
        },
        {
          "text": "."
        }
      ]
    },
    {
      "fragments": [
        {
          "text": "An early guess",
          "strikethrough": true
        },
        {
          "text": " becomes a "
        },
        {
          "text": "testable question",
          "underline": true
        },
        {
          "text": "."
        }
      ]
    }
  ]
}
```

Only fragments accept `action` and `ariaLabel`. A fragment has text; it cannot contain `children`, `sentences`, or more `fragments`. A sentence cannot contain an action directly. See the full [formatting reference](../reference/formatting-reference.md).

### Whitespace

The renderer adds exactly one space between sentence objects. It does not add spaces between fragments or trim their strings. In the example above, the space after `"Our planet is called "` is intentional. Existing leading/trailing spaces remain in the text data; normal HTML whitespace collapsing still affects their visual display. Do not use repeated spaces to align columns. Create proper sections/paragraphs instead of relying on whitespace for layout.

## Localization

Localize `text` or each sentence/fragment `text`, and a linked fragment’s `ariaLabel`. Keep fragment boundaries sensible in both languages; grammatical word order can differ. Prefer one localized value for a whole phrase when splitting it would make French unnatural. 

```json component
{
  "type": "paragraph",
  "sentences": [
    {
      "fragments": [
        {
          "text": {
            "en": "Read the ",
            "fr": "Consultez les "
          }
        },
        {
          "text": {
            "en": "visitor resources",
            "fr": "ressources pour les visiteurs"
          },
          "action": {
            "type": "navigate",
            "target": "/resources"
          }
        },
        {
          "text": "."
        }
      ]
    }
  ]
}
```
External fragment targets accept localized URLs. Fragment order stays shared; use whole sentences or a separate link when languages need different word order. See [localized inline links](../localization/localized-assets-and-urls.md).

## Accessibility

Plain text remains selectable and screen-reader readable. Bold uses strong, italic uses em, underline uses u, strikethrough uses s, and super/subscript use native elements. Do not rely on formatting alone to communicate a critical correction. Inline links need meaningful visible words and should include those words in any `ariaLabel`. A paragraph-level `ariaLabel` is passed to the paragraph; it is not a substitute for readable visible content.

## Common mistakes

**Two competing content forms:**

```json invalid-component
{
  "type": "paragraph",
  "text": "One form",
  "sentences": [
    {
      "text": "Another form"
    }
  ]
}
```
Choose one:

```json component
{
  "type": "paragraph",
  "text": "One clear form."
}
```
**Incorrect recursive text:**

```json invalid-component
{
  "type": "paragraph",
  "sentences": [
    {
      "fragments": [
        {
          "fragments": [
            {
              "text": "Too deep"
            }
          ]
        }
      ]
    }
  ]
}
```
Correct it with a text fragment:

```json component
{
  "type": "paragraph",
  "sentences": [
    {
      "fragments": [
        {
          "text": "A valid fragment",
          "bold": true
        }
      ]
    }
  ]
}
```
Empty paragraph `text` is invalid; empty sentence/fragment text is structurally allowed but should not create an unnamed link.

## Related components

[Heading](heading.md), [link](link.md), [formatting reference](../reference/formatting-reference.md), [bilingual content](../localization/bilingual-content.md).
