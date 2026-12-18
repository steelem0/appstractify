# Text formatting reference

These are text-part properties, not standalone component types. A paragraph contains sentences; a sentence contains text or fragments. The table below is the complete **fragment** contract.

## Property reference

| Property | Type | Required | Default | Accepted values | Description |
| --- | --- | --- | --- | --- | --- |
| `text` | localized text | Yes for a fragment | None | Any string, including empty | The fragment text. Avoid an empty actionable fragment. |
| `action` | action object | No | Omitted | navigate, external | Makes this fragment a hyperlink. |
| `ariaLabel` | localized text | No | Visible linked text | Non-empty string | Used when the fragment has an action; otherwise not rendered as a separate label. |
| `bold` | boolean | No | false | true, false | Wraps this part in strong. |
| `italic` | boolean | No | false | true, false | Wraps this part in em. |
| `underline` | boolean | No | false | true, false | Wraps this part in u. |
| `strikethrough` | boolean | No | false | true, false | Wraps this part in s. |
| `superscript` | boolean | No | false | true, false | Wraps this part in sup; cannot also have subscript true. |
| `subscript` | boolean | No | false | true, false | Wraps this part in sub; cannot also have superscript true. |

## Sentence contract

A sentence accepts the six boolean formatting flags and exactly one of `text` (any string) or `fragments` (a non-empty array of fragments). It does **not** accept id, ariaLabel, action, children or sentences. A fragment has no recursive fragment list.

```json sentence
{
  "fragments": [
    {
      "text": "Read "
    },
    {
      "text": "the guide",
      "bold": true,
      "action": {
        "type": "navigate",
        "target": "/resources"
      }
    },
    {
      "text": "."
    }
  ],
  "italic": true
}
```

Formatting wrappers combine rather than reset each other. A false flag omits that part's own wrapper; it does not cancel emphasis inherited from the sentence. One separator space is inserted between sentence objects; no separators are inserted between fragments, and explicit string whitespace is retained before normal HTML layout.

## Sentence property reference

| Property | Type | Required | Default | Accepted values | Description |
| --- | --- | --- | --- | --- | --- |
| `text` | localized text | Either text or fragments | None | Any string, including empty | Whole-sentence text. Cannot be combined with fragments. |
| `fragments` | array of fragment objects | Either text or fragments | None | At least one fragment | Ordered parts. Fragment boundaries do not add spaces. |
| `bold` | boolean | No | false | true, false | Wraps the complete sentence in strong. |
| `italic` | boolean | No | false | true, false | Wraps the complete sentence in em. |
| `underline` | boolean | No | false | true, false | Wraps the complete sentence in u. |
| `strikethrough` | boolean | No | false | true, false | Wraps the complete sentence in s. |
| `superscript` | boolean | No | false | true, false | Wraps the complete sentence in sup; cannot also have subscript true. |
| `subscript` | boolean | No | false | true, false | Wraps the complete sentence in sub; cannot also have superscript true. |

## Invalid combination

```json invalid-fragment
{
  "text": "2",
  "superscript": true,
  "subscript": true
}
```

Choose one:

```json fragment
{
  "text": "2",
  "superscript": true
}
```

The [paragraph guide](../components/paragraph.md) demonstrates the full progression from simple text to formatted sentences, fragments and inline actions. There is no Markdown/HTML parsing or arbitrary CSS text-formatting property.
