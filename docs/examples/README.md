# Runnable documentation examples

These complete applications are fixtures for the seven [tutorials](../README.md#learning-path). They are separate from the astronomy demonstration under `src/assets/content/`.

| Directory | Purpose |
| --- | --- |
| `first-page/` | One heading and paragraph |
| `first-application/` | Two root sections |
| `navigation/` | Generated root/child menus, button and link |
| `rich-content/` | All nine components and local SVG assets |
| `bilingual-app/` | One hierarchy with English/French display strings |
| `accessible-app/` | Author accessibility review and reading instructions |
| `complete-app/` | Complete bilingual museum guide with application logo |
| `nested-hierarchy/` | Additional complete three-level reference example |

Every directory contains `app.json` and every referenced section file. Applications that use images include those assets. `localization-cases.json` supplies shared resolver expectations for active languages, default/configured-order fallback and literal strings.

Use the copy command in a tutorial only in a backed-up working copy. It replaces files with matching names under `src/assets/content/` and leaves framework schemas intact. Unreferenced old content is not removed by copying and still ships in public assets; review the final content directory before distribution.

## Multilingual example

`localized-content/` is a complete English/French/German application with translated diagram and full-source assets, a shared image, localized logos, section images, alt/captions, external button/fragment URLs, stable internal navigation and every framework UI translation. Its example.org destinations are illustrative and must be replaced. Copy it using the same backed-up-working-copy approach as the tutorials.

## Validation

From the project root:

```sh
npm run docs:check
```

The command validates these applications against the actual schemas, recursively resolves sections, checks targets and local assets, runs localization cases, checks Markdown JSON examples against their fixtures, and checks internal links and documented properties. See [contributor testing](../contributors/testing.md) for its limits and example fence conventions.

The museum text is fictional. Replace illustrative `example.org` links with verified destinations for your own application. The simple museum SVG plan and mark were created for these examples. Use ordinary JSON escaping inside localized values; there is no expression parser.
