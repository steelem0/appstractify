# External action

Open an external destination through the shared platform interface. The current implementation uses a browser window/tab request; it is not a native in-app-browser plugin.

## Property reference

| Property | Type | Required | Default | Accepted values | Description |
| --- | --- | --- | --- | --- | --- |
| `type` | string | Yes | None | `external` | Selects this action handler. |
| `target` | localized URL | Yes | None | See target rules | A shared HTTP(S) URL or map of equivalent destinations by configured language. |

See [localized external destinations](../../localization/localized-assets-and-urls.md). Every URL variant is validated, href/hreflang update reactively, and activation resolves the current selection. Missing entries emit I18N-002 and use the shared fallback policy.

## Target rules

An absolute lowercase `http://` or `https://` URL. The schema rejects other prefixes/whitespace; runtime validation parses the URL and rejects credentials, control characters, literal backslashes and invalid absolute URLs. Query strings and fragments in an otherwise valid external URL are allowed. Use encoded spaces such as `%20` where needed.

## Compatible components and complete examples

```json component
{
  "type": "button",
  "text": "Open an external resource",
  "action": {
    "type": "external",
    "target": "https://example.org/"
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

```json component
{
  "type": "paragraph",
  "sentences": [
    {
      "fragments": [
        {
          "text": "Read an "
        },
        {
          "text": "external resource",
          "action": {
            "type": "external",
            "target": "https://example.org/"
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

The default opener calls window.open with `_blank`, `noopener` and `noreferrer`. External links retain a real href and allow modified browser clicks; normal activation uses the opener interface. Popup policy and native WebView handling depend on the platform. The code does not install Capacitor Browser or provide a tested native browser UI.

## Common mistakes

```json invalid-action
{
  "type": "external",
  "target": "javascript:alert(1)"
}
```
Corrected:

```json action
{
  "type": "external",
  "target": "https://example.org/"
}
```
A credentials-bearing HTTPS URL passes the basic prefix rule but is rejected by the runtime URL boundary:

```json invalid-target
{
  "type": "link",
  "text": "Rejected URL",
  "action": {
    "type": "external",
    "target": "https://user:example-password@example.org/"
  }
}
```

Fix the JSON, save, reload, follow the control, and review diagnostics. Unknown internal targets disable buttons or replace links with unavailable text. Unsafe external targets are not opened.

[All actions](../action-reference.md) · [Button](../../components/button.md) · [Link](../../components/link.md)
