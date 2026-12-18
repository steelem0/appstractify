# Build an application with Appstractify

Appstractify turns local JSON files into a navigable, bilingual application. You describe pages and their content; the existing framework supplies the screen layout, navigation, rendering and language controls.

## Choose a starting point

- **New to JSON:** start with [Introduction](getting-started/introduction.md), [Installation](getting-started/installation.md), and [Your first app](getting-started/your-first-app.md).
- **Writing content:** use [JSON fundamentals](fundamentals/understanding-json.md), [Sections](application/sections.md), and the [component library](components/README.md).
- **Looking up a property:** open [application properties](reference/application-properties.md), [section properties](reference/section-properties.md), [component reference](reference/component-reference.md), or [actions](reference/action-reference.md).
- **Extending the framework:** use the separate [contributor guide](contributors/architecture.md). Ordinary authors do not need Angular knowledge.

## Learning path

1. [Your first page](tutorials/your-first-page.md)
2. [Your first application](tutorials/your-first-application.md)
3. [Building navigation](tutorials/building-a-navigation-menu.md)
4. [Rich content](tutorials/rich-content.md)
5. [A bilingual application](tutorials/building-a-bilingual-app.md)
6. [Accessible application development](tutorials/accessible-application-development.md)
7. [A complete application](tutorials/building-a-complete-app.md)

Every tutorial has complete files in [the example directory](examples/README.md). The fictional River Museum provides a running example; component guides also use field guides, learning resources, travel information and reference manuals. Replace the sample text with accurate content for your own audience.

## Authoring guides

| Topic | Guides |
| --- | --- |
| Setup | [Prerequisites](getting-started/prerequisites.md), [installation](getting-started/installation.md), [project structure](getting-started/project-structure.md) |
| Data concepts | [JSON](fundamentals/understanding-json.md), [composition](fundamentals/nesting-and-composition.md), [how content becomes an app](fundamentals/how-appstractify-works.md) |
| Application | [Configuration](application/application-configuration.md), [sections](application/sections.md), [nested sections](application/nested-sections.md), [navigation](application/navigation.md), [shell](application/application-shell.md), [assets](application/assets.md) |
| Components | [Nine available components](components/README.md), [formatting reference](reference/formatting-reference.md) |
| Languages | [Bilingual content](localization/bilingual-content.md), [value syntax](localization/localization-syntax.md), [localized assets/URLs](localization/localized-assets-and-urls.md), [language switching](localization/language-switching.md) |
| Appearance | [Default theme](styling/default-theme.md), [JSON presentation options](styling/component-presentation.md) |
| Accessibility | [Fundamentals](accessibility/accessibility-fundamentals.md), [accessible content](accessibility/accessible-content.md), [publication checklist](accessibility/accessibility-checklist.md) |
| Errors | [Validation](validation/schema-validation.md), [troubleshooting](validation/troubleshooting.md) |
| Distribution | [Web](deployment/web.md), [Android preparation](deployment/android.md), [iOS preparation](deployment/ios.md) |

## Implemented and planned

The active reference documents nine components and two actions. Content and navigation are local; Configured languages share each content file through structured value maps. The default image viewer is a zoomable **web dialog**, including when the web application is hosted in a native shell. There is no implemented native image viewer, JSON theme file, authentication system or authoring Studio. See [current limitations and implementation differences](reference/implementation-status.md) and the separate [roadmap](roadmap.md).

## Check your work

Run `npm run docs:check` from the project directory to validate the examples, schema property coverage, internal links, routes, assets and localization cases. Open the application as well: schema validation cannot judge the quality of your wording, translations or accessibility. Native setup recipes are documented preparation steps, not claims of tested native builds.
