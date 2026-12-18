# Appstractify

Appstractify is an independent, accessibility-first Ionic Angular/Capacitor framework for content-driven applications. Authors define application structure, navigation, localized text and assets and presentation in local JSON. Changing content does not require Angular, TypeScript, HTML or CSS edits.

Build museum guides, field guides, educational readers, travel references, public employee handbooks and reference manuals. The astronomy demonstration is one possible application, not a dependency of the framework.

## Documentation

Start with the **[application development and content authoring guide](docs/README.md)**.

- [Install and run the demo](docs/getting-started/installation.md)
- [Create your first app](docs/getting-started/your-first-app.md) and [learn JSON through content](docs/fundamentals/understanding-json.md)
- [Seven progressive tutorials](docs/README.md#learning-path) with [complete runnable examples](docs/examples/README.md)
- [Application configuration](docs/reference/application-properties.md), [sections](docs/application/sections.md), [components](docs/components/README.md), [actions](docs/reference/action-reference.md) and [localization](docs/localization/localization-syntax.md)
- [Accessibility checklist](docs/accessibility/accessibility-checklist.md), [troubleshooting](docs/validation/troubleshooting.md) and [deployment](docs/deployment/web.md)
- [Framework contributor guide](docs/contributors/architecture.md) and [development instructions](AGENTS.md)

See [structured localization](docs/localization/localization-syntax.md), [assets and URLs](docs/localization/localized-assets-and-urls.md), and the [complete three-language example](docs/examples/README.md#multilingual-example). Native image viewing, media components and Studio remain planned.

## Run locally

Use Node `^24.15.0` or `>=26.0.0`, as declared in package.json. Node 24.22.1 was used for repository validation. Run commands in this directory, containing `package.json` and `angular.json` (the inner Appstractify directory in the supplied workspace).

```sh
npm ci
npm start
```

Open `http://localhost:4200`. Edit application JSON and images under `src/assets/content/`, keeping its framework-owned `schemas/` directory intact. Save and reload the browser after content changes.

```sh
npm run docs:check
npm run lint
npm run test:unit
npx playwright install chromium
npm run test:e2e
npm run build
```

The Playwright installation command is needed once when a compatible browser is not already installed. Production web output is `www/`; [hosting needs application-route fallbacks and normal asset handling](docs/deployment/web.md). Native preparation is a separate, unexecuted recipe for [Android](docs/deployment/android.md) or [iOS](docs/deployment/ios.md), requiring platform projects, toolchains and signing.

## Current capabilities

Nine registered components cover headings, formatted paragraphs, cards, containers, buttons, links, images, dividers and generated section menus. Two actions support internal navigation and HTTP(S) destinations. A recursive section tree supplies both drawer navigation and content menus. Configured languages share the same structure. Text, images, accessibility and external destinations use language maps; the supplied content is migrated from the earlier inline format. The responsive Ionic shell provides language controls, Back navigation, focus handling and a desktop split pane.

The default image viewer is a zoomable web dialog. Native image viewing, JSON-wide theming, authentication, remote content and Appstractify Studio are not implemented. See [implementation differences and limits](docs/reference/implementation-status.md) and the [roadmap](docs/roadmap.md). Accessibility is a design objective; authored applications still require review and testing.

The framework uses Angular 22, Ionic Angular 9, Capacitor 9, TypeScript 6, Signals, Angular Router and AJV. Framework code lives under `src/app/`; content lives under `src/assets/content/`. Architecture decisions are recorded in [ADR 0001](docs/adr/0001-content-engine.md) and [ADR 0002](docs/adr/0002-ionic-shell-navigation.md). Markdown remains the authoritative documentation; no documentation website is added.

This independent repository contains no employer-owned code, schemas, documentation or assets. It does not yet declare a distribution license; choose one before redistribution.
