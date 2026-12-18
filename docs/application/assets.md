# Images, icons and asset paths

Place authored images under `src/assets/content/images/`. In JSON, paths start with `images/` and omit `src/assets/content/`:

```json component
{
  "type": "image",
  "src": "images/venue-plan.svg",
  "alt": "Three connected exhibition rooms labeled A, B and C."
}
```

The framework resolves that value to `assets/content/images/venue-plan.svg`. It does not accept arbitrary paths or remote image URLs.

## Supported paths

Use letters, digits, hyphens or underscores in file/directory names. The final filename has exactly one extension from this lowercase list: `avif`, `gif`, `jpg`, `jpeg`, `png`, `svg`, `webp`. For example, `images/maps/site-plan.svg` is valid; `images/site.plan.svg` is not because the basename contains another dot. Keep file case consistent on hosts with case-sensitive filesystems.

Spaces, queries, fragments, encoded traversal, `..`, backslashes and filesystem/remote URLs are rejected. The [path utility](../../src/app/core/utilities/content-paths.ts) and schemas are the implemented contract. Use original or appropriately licensed, project-controlled artwork; treat SVG source as project code rather than accepting arbitrary uploads.

## Three different image uses

| Use | JSON field | Behavior |
| --- | --- | --- |
| Content figure | image component `src` | Informative alt or explicit decoration, optional caption, default web viewer |
| Navigation artwork | section `image` | Decorative card/grid preview, cropped to its presentation; not displayed in list/drawer |
| Drawer branding | app `logo` | Decorative beside the localized application name |

The web favicon is separately referenced by `src/index.html`; a JSON logo does not replace it. Native launcher icons and splash screens are packaging resources, also separate from these content fields.

## Size, errors and publication

Content images preserve their aspect ratio and fit the reading width. Navigation previews use an object-fit crop, so keep important decorative detail away from the edges. Compress large photos before shipping. The content image component currently uses lazy loading; an above-the-fold image may generate an Angular LCP advisory in development.

An image-component failure shows a localized fallback and IMAGE-LOAD warning. Missing optional navigation artwork or a logo falls back to text/glyph presentation. Schema checks validate path structure; file-existence checks in `docs:check` catch missing referenced local images. A browser/device check is still needed for actual decoding and appearance.

Angular copies the entire assets directory to the build, including unreferenced files. Do not store private drafts or credentials there. There is no authentication or private asset service in this phase.

## Language-specific assets

Image src/fullSrc, section image and application logo accept shared paths or language maps. Language suffixes and directories both work; names are explicit, never inferred. Every variant retains the same path restrictions and is checked for existence. See [localized assets and URLs](../localization/localized-assets-and-urls.md) for coherent image/alt/fullSrc fallback. Future document/media paths need their own validators.
