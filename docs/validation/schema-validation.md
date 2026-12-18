# Schema validation and editor assistance

The program uses AJV in strict mode with bundled JSON Schema draft-07 contracts. It validates app configuration, section structure and each registered component. Unknown properties are rejected. Trusted schemas remain under `src/assets/content/schemas/`; do not remove them when replacing demonstration content.

## What each check does

| Check | Detects | Does not prove |
| --- | --- | --- |
| JSON syntax/editor | Broken quotes, commas, braces and JSON types | Framework-specific behavior |
| Runtime AJV/registry | Required/extra properties, enum/range violations, invalid children and unsupported types | Quality of labels/translations or asset decoding |
| Section loader/action resolver | Slugs, missing section files, duplicate references and invalid destinations | Published host configuration or physical native behavior |
| docs:check | Documented examples/properties, complete tutorial and current-app references, assets, links and shared resolver cases | Visual layout, external website availability, native builds or WCAG conformance |
| Production build | Angular/TypeScript/templates/styles and asset bundling | Runtime JSON correctness by itself |

```sh
npm run docs:check
npm run build
```

Open the application after saving/reloading content. Diagnostics identify severity, code, source file, property path, message and a suggestion where available. Fatal configuration errors stop content rendering; section errors produce controlled error pages; invalid components preserve valid siblings; warnings remain visible.

## Every language variant

Shared schemas validate all text/path/URL entries, even inactive languages. Configuration-aware inspection reports unconfigured/missing languages and incomplete image bundles. Runtime initialization checks each unique local image using HEAD, reporting ASSET-001 for missing files or HTML rewrites and ASSET-CHECK when the request cannot verify a file. The docs command checks the same references on disk. Missing translations remain diagnostics even when fallback is usable. A component with invalid/unusable translation data renders the standard unavailable notice while valid siblings remain. Incomplete image bundles can still display a coherent fallback and retain their diagnostics.

## Editor validation

Visual Studio Code supports JSON schema associations. Merge this example into its workspace settings if you want editor assistance; do not overwrite unrelated settings:

```json data
{
  "json.schemas": [
    {
      "fileMatch": [
        "/src/assets/content/app.json"
      ],
      "url": "./src/assets/content/schemas/app.schema.json"
    },
    {
      "fileMatch": [
        "/src/assets/content/sections/**/*.json"
      ],
      "url": "./src/assets/content/schemas/section.schema.json"
    }
  ]
}
```

The schemas reference `urn:appstractify:localization`, registered by the Angular and documentation validators. An editor may also require that schema id to be registered against the local localization.schema.json through its schema catalog; unresolved URI messages are editor-resolution issues. Runtime/docs checks load the complete schema set.

Use associations rather than inserting a `$schema` property into content: the current app/section schemas reject that extra property.

The section schema deliberately leaves component item schemas open for the registry to validate individually. Consequently editor assistance catches app/section properties but is **not complete nested-component autocomplete or validation**. Use the individual component references and runtime/docs checks for those objects. A future editor can integrate the registry more deeply; that capability is not implemented.

## Example checking conventions

Markdown JSON fences identify app, section, component, action, sentence, fragment or component-array examples. Full tutorial-file fences also identify their fixture file and are checked for exact parsed equality. Explicitly marked invalid examples must fail. This is documentation tooling metadata, not a field authors should put in JSON. Contributor details are in [testing](../contributors/testing.md).

For common messages and corrections, continue to [troubleshooting](troubleshooting.md).
