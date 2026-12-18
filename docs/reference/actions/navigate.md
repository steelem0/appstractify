# Navigate action

Open an existing internal section without changing the application language. Targets are resolved against the section index, not treated as arbitrary filesystem paths.

## Property reference

| Property | Type | Required | Default | Accepted values | Description |
| --- | --- | --- | --- | --- | --- |
| `type` | string | Yes | None | `navigate` | Selects this action handler. |
| `target` | string | Yes | None | See target rules | The destination. It is structural and is not localized. |

## Target rules

An absolute canonical path such as `/visit` or `/collection/garden`. Use lowercase slug segments separated by single slashes. No extension, query string, fragment, relative path, encoded separators or dot segments.

## Compatible components and complete examples

```json component
{
  "type": "button",
  "text": "Plan your visit",
  "action": {
    "type": "navigate",
    "target": "/visit"
  }
}
```

```json component
{
  "type": "link",
  "text": "Read the visitor resources",
  "action": {
    "type": "navigate",
    "target": "/resources"
  }
}
```

```json component
{
  "type": "paragraph",
  "sentences": [
    {
      "fragments": [
        {
          "text": "Continue to "
        },
        {
          "text": "the collection",
          "action": {
            "type": "navigate",
            "target": "/collection"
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

Appearance belongs to the component, not the action. Generated navigation cards derive their own links from sections and have no action property.

## Localization and accessibility

Translate the surrounding button/link/fragment label, not type or target. Use descriptive visible words; preserve those words in a custom ariaLabel. Tell readers when an external destination opens another browsing context where that helps them choose.

## Platform behavior

Angular Router and the Ionic outlet handle internal navigation/history. Direct links need the host fallback described in web deployment. Native universal links are not configured automatically. A referenced section whose file failed to load can still have a controlled error route.

## Common mistakes

```json invalid-action
{
  "type": "navigate",
  "target": "../visit"
}
```
Corrected:

```json action
{
  "type": "navigate",
  "target": "/visit"
}
```
A structurally valid target that has no configured section is also unusable:

```json invalid-target
{
  "type": "button",
  "text": "Missing destination",
  "action": {
    "type": "navigate",
    "target": "/not-configured"
  }
}
```

Fix the JSON, save, reload, follow the control, and review diagnostics. Unknown internal targets disable buttons or replace links with unavailable text. Unsafe external targets are not opened.

[All actions](../action-reference.md) · [Button](../../components/button.md) · [Link](../../components/link.md)
