# Phase 1 content engine

Status: accepted; the original router-outlet choice is superseded by ADR 0002.

## Decisions and reasons

- Load and validate local JSON before the router's initial navigation. Generate a flat route table from canonical section paths; URL structure still represents the hierarchy. This makes direct links and history work without application-specific route code. Path-based hosting must rewrite unknown application URLs to `index.html`.
- Keep content definitions independent of Angular views. A dependency-injected registry associates a type, schema, and standalone view. Validate each component independently, including children, so one invalid child does not remove a valid container or its siblings. Invalid sections retain an error route; invalid application configuration is fatal.
- Retain the section tree and render nodes during language changes. Signals and a pure pipe update strings without rebuilding routes, loading files again, or recreating component instances.
- Use JSON Schema draft-07 with strict AJV validation. Component child arrays are validated recursively through the registry, rather than a closed union in a central schema, so extensions can register their own schemas. AJV compiles trusted bundled schemas; JSON content is never compiled or executed.
- Original Phase 1 choice (superseded by [ADR 0002](0002-ionic-shell-navigation.md)): use the ordinary Angular router outlet and browser history, with Ionic layout components. This keeps focus management explicit and avoids keeping hidden pages in an Ionic navigation stack. A Capacitor back-button adapter uses the same history; native platform verification remains a later task.
- Use HTTP(S) destinations only and local image paths only. Opening destinations and viewing images have injection-token interfaces. The Phase 1 image viewer uses a browser modal dialog with zoom controls. Native image viewer plugins are deliberately deferred.

The localization grammar and English/French-only contract below are historical, superseded by [ADR 0003](0003-localized-content-values.md). Use structured language maps for current content.

## Localization grammar (defined before parser implementation)

```ebnf
string     = { literal | expression } ;
expression = "{{", ws, "lang", ws, "|", ws, quoted, ws, "|", ws,
             quoted, ws, "|", ws, quoted, ws, "}}" ;
quoted     = single-quoted | double-quoted ;
ws         = { space | tab | newline | carriage-return } ;
```

The three quoted values mean English, French, and fallback, respectively. Either quote style may delimit any value. Inside a value, a matching quote ends it; apostrophes inside single-quoted values must be written `\'`, or the value can use double quotes. Backslash escapes are `\\`, `\'`, `\"`, `\|`, `\{`, and `\}`. A pipe or brace inside a quoted value can also appear literally. The same escapes work in surrounding literal text; `\{\{` produces a literal opening delimiter. Unknown or dangling escapes are errors. No nesting, interpolation, code, or HTML is evaluated.

Expressions can occur multiple times within surrounding text. Missing/empty requested translations use the fallback, then English, then French, then an empty string. Unsupported language identifiers use that same fallback order. Malformed expressions are reported with a character offset, and the original malformed text remains visible. Language selection is limited to the configured subset of `en` and `fr`; parser fallback is also defined for unsupported languages for callers and future extensions.

Sentence objects receive exactly one separating space. Fragment text and its explicit whitespace are preserved; no whitespace is added between fragments. Localization never trims translations.

## Consequences

Bundled schemas must be retained when replacing demo content. Content is loaded eagerly in Phase 1; large catalogues may need a later loading strategy. English and French framework interface strings are separate from application content. Automated tests support accessibility work but cannot establish WCAG conformance.

References: [Angular application initializers](https://angular.dev/api/core/provideAppInitializer), [AJV strict validation](https://ajv.js.org/strict-mode.html).
