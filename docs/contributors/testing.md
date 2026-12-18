# Testing and documentation maintenance

Use a supported Node version from [prerequisites](../getting-started/prerequisites.md). Run commands in the directory containing `package.json`. Choose the smallest meaningful checks for a change, and report exactly what ran. Native preparation recipes and screenshots are not substitutes for execution evidence.

## Available commands

| Command | Checks |
| --- | --- |
| `npm run docs:check` | Type-checks the docs script, then checks documented JSON, fixture graphs, local assets, localization expectations, internal links and property/type coverage |
| `npm run test:unit` | Angular/Vitest unit tests once, without watch mode |
| `npm run test:unit -- --include app/core/utilities/localized-value.spec.ts` | Example targeted Angular unit-test file filter |
| `npm run test:e2e` | Existing Playwright Mobile Chrome tests; starts or reuses a development server on port 4200 |
| `npm run typecheck:e2e` | Type-checks Playwright sources |
| `npm run lint` | Angular ESLint, end-to-end type-checking and the existing TypeScript/HTML Prettier check |
| `npm run build` | Compiles the production browser bundle into `www/` |

For first-time browser-test setup, install the existing Playwright Chromium browser with `npx playwright install chromium`. This downloads a browser, not another project dependency. Set `PLAYWRIGHT_BROWSERS_PATH` consistently if your environment uses a custom browser cache. Do not claim a browser test passed when its browser or server could not start.

The new documentation script is `scripts/check-docs.mts`, type-checked by `tsconfig.docs.json` and run with Node's TypeScript support. A narrowly scoped register-typescript.mts resolver lets Node follow the trusted framework's extensionless imports without changing Angular source conventions. It adds no runtime application dependency and is not part of the Angular production bundle. Current Node may print a module-type detection warning when importing pure `.ts` utilities from this package; that notice is separate from validation errors.

## What docs:check verifies

The checker reads the actual application, section and component schemas. Registered built-in type names come from `register-components.ts`; every registered type must have a guide and a schema definition. Property tables in each component guide and the application/section/action references must match the corresponding schema keys; formatting tables cover both fragments and sentences. Registered built-in action handlers must agree with the discriminated schema branches. Installed Ionicons names must be listed in the icon reference. This catches missing, extra or newly introduced property names, but does not prove that prose descriptions or default values are correct: inspect TypeScript/renderers when updating those.

Every application under `docs/examples/**/app.json`, plus the current referenced application at `src/assets/content/app.json`, is checked recursively. The checker verifies schema-valid data, sibling identities/references, section file resolution, supported/default language consistency, action destinations, local image existence and configuration-aware localized-value inspection. Full tutorial JSON fences are compared with their fixture files, preventing copies from drifting.

Standalone snippets use the complete museum application as their route/asset context. App reference snippets use its root routes; section snippets with children use `/collection` as their owner context. Other hierarchies should use a complete fixture and `file=` fences. Use `component context=demo` for current demo assets/routes, or `context=localized-content` for the checked three-language example; the checker applies that application’s language policy. Plain strings remain literal.

Markdown links/images must point to existing repository files; Markdown heading fragments must exist. External links are not fetched by the local command. Localization case fixtures assert exact active/default/configured-order results and their resolved languages. Deliberately invalid examples must actually fail, so a corrected implementation cannot leave a misleading “bad” example unnoticed.

## JSON fence conventions

Use a language tag plus a validation kind on every JSON code fence:

| Metadata after `json` | Meaning |
| --- | --- |
| `app`, `section` | Complete corresponding content object |
| `component`, `components` | One registered component or a sibling component array |
| `action`, `sentence`, `fragment` | Complete corresponding sub-object |
| `component context=demo` | Validate a snippet against the current app’s languages, routes and assets |
| `file=examples/complete-app/app.json` | Exact parsed copy of a checked fixture, relative to `docs/` |
| `invalid-component`, `invalid-section`, `invalid-app`, `invalid-action`, `invalid-components` | Intentionally schema-invalid or semantically invalid example |
| `invalid-localization` | Component with invalid or incomplete translation data, including expected warnings |
| `invalid-target` | Component containing an unsafe or unresolved destination/asset |
| `invalid-json` | Deliberately invalid JSON syntax |
| `data` | Valid JSON used as editor settings, contributor schema data or a specifically explained partial object, rather than application content |

Use `data` only for genuinely different contracts. Do not label broken author examples as data to bypass schema checks. All ordinary component examples must validate with the registered schemas. Contributor proposals must say explicitly that they are not installed authoring features.

## Implementation and manual tests

Use existing unit-test patterns for resolver output, schema failures, loader paths, action resolution and error reporting. Test rendered semantics for components and browser behavior for navigation stacks, retained-page context, menu/Back controls, focus, dialog close and reactive language changes. Favor tests that verify observable behavior over mirroring implementation details.

Run relevant manual checks for keyboard input, assistive technology, text resizing, contrast, translations and touch interactions. The docs checker does not perform an accessibility audit, assert external content quality, open native projects, verify signing, enforce production hosting rewrites or prove every described UI behavior. The [accessibility checklist](../accessibility/accessibility-checklist.md) covers author review; [implementation status](../reference/implementation-status.md) records limitations.

## Definition of done

A new component, action, setting or behavior requires synchronized TypeScript contracts, schemas, author/reference documentation, a valid complete example, accessibility/localization guidance and meaningful tests. This requirement is recorded in [AGENTS.md](../../AGENTS.md). Update index links and implemented/planned status, then run `npm run docs:check` and relevant implementation checks.

A CI job can run the same `npm ci`, `npm run docs:check`, `npm run lint`, `npm run test:unit`, browser setup/tests and `npm run build` commands as appropriate to its environment. This task adds a reusable validation command; it does not install a CI service or publish a documentation website. Markdown remains authoritative.
