# How content becomes an application

1. The application reads `assets/content/app.json` and validates its required properties.
2. It follows root section slugs, then follows each section's child slugs recursively.
3. It derives full paths such as `/collection/garden`, preserving the configured order.
4. It validates each component through the registry, including nested children.
5. It creates routes and navigation from the section tree and renders the current page.
6. Language controls update visible strings and accessibility labels while keeping the page and component identities.

The browser fetches JSON during startup. It does not discover every file in the directory automatically, and it does not execute code from the files. HTML-looking content is rendered as text.

## One source, several presentations

A section's title, description and icon supply its drawer entry and generated section-menu destinations. `section-menu` chooses whether to present root sections or immediate children as cards, a grid or a list. You add the section once and choose presentations where they are useful.

## Defaults reduce repetition

Filename slugs supply fallback labels, headings default to rank 2, and a section without a top-level rank-1 heading receives its section title as a page heading. Buttons use the primary Ionic presentation unless configured otherwise. See each component reference for the exact defaults.

## Errors have different scopes

A bad application configuration stops application content from rendering. A bad section retains a controlled error page. A bad component becomes an unavailable placeholder without discarding valid siblings. Warnings, such as a malformed localization expression or a skipped heading rank, remain visible in diagnostics.

JSON structure validation cannot prove that a statement is accurate, a translation is good, or an alternative text is meaningful. Authors review those qualities and test the finished interface. Start with [schema validation](../validation/schema-validation.md) and [accessibility responsibilities](../accessibility/accessibility-fundamentals.md).

All localized values are resolved by one shared service: text, image variants, accessibility and external URLs. Schema/content validation checks all language variants before use; image existence uses HEAD in the browser and filesystem checks in docs:check. The framework never evaluates JSON as an expression or template.
