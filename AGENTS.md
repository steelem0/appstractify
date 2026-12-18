# Appstractify development instructions

Follow the existing standalone Angular, Ionic, Signals, registry, schema and platform-interface architecture. Keep framework code independent of demonstration content. Preserve unrelated workspace changes. Do not commit, publish, or modify native signing/deployment settings unless requested.

## Documentation is part of completion

For every new component, action, configuration property or framework behavior:

- Update the TypeScript contract and the corresponding JSON Schema together.
- Update the relevant author guide/reference and contributor guidance when applicable.
- Provide at least one complete, valid JSON example and relevant accessibility and localization guidance.
- Add or update meaningful implementation tests and documentation fixtures.
- Run `npm run docs:check` and the smallest relevant implementation checks. Report checks that were not run.
- Keep implemented capabilities separate from planned features in `docs/roadmap.md`.

Content-author documentation must work without Angular, HTML or CSS edits. Put framework extension instructions under `docs/contributors/`. Keep native setup/deployment recipes clearly labeled when they have not been executed. Never present a successful schema check as WCAG conformance.

Use Node 24.15+ in the Node 24 line, or another version allowed by package.json. All commands run from this directory. Do not add dependencies or a documentation website when Markdown and existing tools suffice.

Localized content must use shared strings or language maps through the central LocalizationService/resolver. Validate every configured variant, retain scalar internal routes, apply asset/URL-specific security rules, and keep related media/descriptions in one resolved language. Future media and Studio must follow ADR 0003; do not reintroduce JSON expression syntax or separate localization engines.
