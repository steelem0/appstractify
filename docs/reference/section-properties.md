# Section properties

A section is the object in `sections/<slug>.json`, or its corresponding parent directory for a child. It can be an empty object, although useful pages should have content or subsections. The route is derived from references and filenames, not a property in this object.

## Property reference

| Property | Type | Required | Default | Accepted values | Description |
| --- | --- | --- | --- | --- | --- |
| `title` | localized text | No | Human-readable filename slug | Non-empty string | Header, navigation and automatic page-heading label. Does not override explicit heading text. |
| `description` | localized text | No | Omitted | Non-empty string | Summary shared by drawer and generated menus. |
| `icon` | string | No | folder-outline | Ionicons-style kebab-case name | Known installed name displays its glyph; an unknown valid name uses the folder fallback. |
| `image` | localized asset | No | Omitted | Validated local images/ path | Decorative navigation artwork for card/grid layouts. The drawer/list do not display it. |
| `components` | array of component objects | No | Empty array | Registered types | Ordered page content. Each object is validated independently through the registry. |
| `sections` | array of slug strings | No | Empty array | Valid immediate child slugs | Ordered child references resolved relative to this section. |

## Naming and semantics

Do not add `slug`, `path`, `route`, `url`, `children` or `action` fields to a section. Those names are not section configuration. A section's `sections` are file references; a component container's `children` are embedded component objects. See [sections](../application/sections.md) and [nested sections](../application/nested-sections.md).

The optional image accepts a shared safe path or language map; title/description accept shared text or maps. All configured variants are checked and update reactively. See [localized assets](../localization/localized-assets-and-urls.md).
