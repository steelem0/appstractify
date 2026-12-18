# Shared localization reference

## Content contract

```ts
export type Language = string;
export type LocalizedValue<T = string> = T | Readonly<Record<Language, T>>;
export type LocalizedText = LocalizedValue<string>;
export type LocalizedAsset = LocalizedValue<string>;
export type LocalizedUrl = LocalizedValue<string>;
```

Current localized properties are scalar strings or maps of strings. A map contains configured language tags as keys, not objects with expressions, fallback properties or execution instructions. Plain strings are returned unchanged.

| Property family | Contract | Scalar validation |
| --- | --- | --- |
| Names, titles, labels, descriptions, captions, informative alt | LocalizedText | Nonempty text; displayed through interpolation |
| Sentence/fragment text | LocalizedText | Any string, including intentional empty fragments |
| Image src/fullSrc, section image, application logo | LocalizedAsset | Safe local `images/` path and supported image extension |
| External action target | LocalizedUrl | Safe HTTP(S), without credentials/control characters |
| Internal action target | string | Existing canonical absolute section route; never a language map |

The reusable schema lives in `src/assets/content/schemas/localization.schema.json`. It defines language tags, nonempty text, text parts, image assets and external URLs. Configuration-aware validation then checks configured keys, translation completeness, image pairing and every local asset's existence. See [syntax and fallback](../localization/localization-syntax.md).

The existing accessible-name property is `ariaLabel`; `accessibilityLabel` is not an alias. Forms, table captions and media transcripts are future component contracts, not currently accepted fields.

## Framework control translations

`app.json.ui` is an optional object with the keys below. Each value is LocalizedText. Omitted keys use the built-in English/French catalog. Other configured languages should supply their own translations; I18N-004 identifies gaps. A partial custom map follows the same selected/default/configured-order policy and emits missing-translation diagnostics.

The [multilingual example application](../examples/localized-content/app.json) includes complete English/French/German control translations. Its UI translations do not change native application identity or install a different Ionic locale.

| Key | Purpose |
| --- | --- |
| `openMenu` | Menu toggle accessible name |
| `closeMenu` | Menu dismissal accessible name |
| `back` | Back button |
| `overview` | Parent-section overview label |
| `subsections` | Expandable branch description |
| `exploreSections` | Root navigation landmark |
| `exploreChildren` | Child navigation landmark |
| `noSections` | Empty navigation message |
| `navigation` | Drawer landmark |
| `language` | Language-control group name |
| `skip` | Skip-to-content link |
| `loading` | Startup status |
| `configurationError` | Startup failure heading |
| `unavailable` | Unavailable component/page notice |
| `notFound` | Unknown-route heading |
| `returnHome` | Return link |
| `diagnostics` | Content-diagnostics heading |
| `imageUnavailable` | Image failure status |
| `viewImage` | Viewer trigger prefix |
| `close` | Image-viewer Close button |
| `zoomIn` | Increase zoom |
| `zoomOut` | Decrease zoom |
| `viewer` | Viewer dialog/viewport name |
| `invalidAction` | Unavailable destination notice |

Diagnostic details remain English technical messages. Browser/OS-native controls, third-party destinations and future media controls are not translated by an application UI map. Automatic right-to-left layout is not introduced by this change; review relevant languages and layouts explicitly.
