# Roadmap: planned capabilities

This page describes possibilities, not supported JSON contracts. There are no placeholder component guides for these features.

## Content and interaction

Planned work includes tables, general/advanced lists, JSON content accordions/tabs, galleries, audio/video, PDF/document viewers, forms, quizzes, state expressions and conditional rendering. Navigation uses Ionic accordions today; that does not make an accordion content type available.

## Platform and authoring

Native iOS/Android image viewing, verified device integration, remote content management, JSON theme configuration, broader theme/dark appearance support, a visual editor, CLI scaffolding, npm package distribution and any monorepo change remain outside the implemented reference.

Appstractify Studio is intended as a **development-only visual authoring environment**. It is not installed, a production bundle feature, or a prerequisite for writing content. A future documentation website may use Appstractify to render its own JSON-defined documentation. For now Markdown is the authoritative guide; this task does not build that website.

## Suggested order

Prioritize manual accessibility/device verification and content-author feedback on the current library. Then define and test any new component's TypeScript contract, schema, rendering, author guide, valid examples, accessibility and localization together. Follow the [contributor completion checklist](contributors/testing.md#definition-of-done).

## Localization requirements for future media

Future documents/downloads, audio/video, posters, caption tracks and transcripts must reuse LocalizedValue and the shared fallback policy, with their own scalar path/URL validators and all-language asset existence checks. Related assets/descriptions must remain language-compatible. Studio should expose per-language text/asset/URL fields, translation completeness and accessibility diagnostics. See [ADR 0003](adr/0003-localized-content-values.md). No new media component is added by the localization refactor.
