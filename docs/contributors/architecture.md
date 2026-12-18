# Framework architecture

This guide is for framework contributors. Content authors should begin with [the author documentation](../README.md). Keep framework behavior independent of the museum or astronomy examples; a destination name must come from content, not a renderer branch.

## Initialization and content flow

`src/main.ts` bootstraps standalone Angular with Ionic providers, `IonicRouteStrategy`, HTTP and routing. Its initializer registers content components, then loads configuration and initializes native Back handling. Registration must precede parsing content.

```mermaid
flowchart LR
  A[app.json] --> B[AppConfigService]
  B --> C[SectionLoaderService]
  C --> D[ComponentRegistryService]
  D --> E[RenderNode tree]
  C --> F[Section routes and navigation index]
  E --> G[ComponentRendererComponent]
  G --> H[Registered Angular views]
  F --> I[Application shell and section menus]
```

`AppConfigService` validates the application object and supported/default language relationship, loads the recursive section tree, and resets Angular's route configuration. `SectionLoaderService` resolves slug references into local files, builds canonical paths, normalizes title defaults, and reports errors while retaining useful navigation context. The first root section becomes the `/` redirect. An invalid section can still have a route that displays its error state.

Schemas are trusted framework assets under `src/assets/content/schemas/` and are imported by `SchemaValidatorService`. Application JSON is untrusted runtime data. AJV validation narrows that data before rendering; a TypeScript interface alone does not validate JSON. Validation also checks localization syntax and provides structured issues through `ContentIssuesService`.

## Contracts and registration

| Concern | Source |
| --- | --- |
| Application and sections | `src/app/core/models/application.model.ts`, `section.model.ts` |
| Shared component, built-in definitions, render nodes | `src/app/core/models/component.model.ts` |
| Sentences and fragments | `src/app/core/models/text-formatting.model.ts` |
| Built-in actions and resolved destinations | `src/app/core/models/action.model.ts` |
| Component registration and validation | `src/app/core/services/component-registry.service.ts` |
| Built-in registration composition | `src/app/components/register-components.ts` |
| Schema compiler and diagnostics | `src/app/core/services/schema-validator.service.ts` |
| Rendering | `src/app/engine/component-renderer/component-renderer.component.ts` |

`ContentComponent` is the extension contract. `ComponentDefinition` is the closed union of built-in definitions. The broad base interface does not make a field legal on a built-in JSON component: its registered schema controls accepted properties. Only built-in card/container schemas currently permit `children`.

A registration supplies a type string, Angular view implementing `ContentView<T>`, and JSON Schema. Duplicate types throw. `parseComponents` validates each node, detects duplicate sibling identities and recursively parses children. It emits `ComponentNode` or `InvalidComponentNode`, preserving source and property paths. Invalid nodes display a readable localized notice instead of throwing from a template. After schema validation, registry-level checks apply the configured language policy to each component’s own properties; child failures preserve their valid parent/siblings. Incomplete image bundles can render their coherent fallback with diagnostics.

`ComponentRendererComponent` resolves the registered view and creates it through `NgComponentOutlet`, passing the validated node as an input. There is no central switch statement per component. Composing views render `node().children` through the same renderer, rather than re-parsing JSON or maintaining a second child array.

## Shell, retained pages and navigation

`ApplicationShellComponent` owns one Ionic split pane, menu, shared toolbar and `IonRouterOutlet`. `SectionRendererComponent` owns page content and semantic article/heading markup. Ionic retains views in the outlet stack, so each view keeps its own route snapshot/section context. `RenderNode.sectionPath` travels through nested components so a retained page's `section-menu` continues to select that page's children rather than the active page's children.

`NavigationService` derives navigation and current-page state from the section index/router. Drawer links and generated menus share section titles, descriptions, icons and paths. The shared Back control checks and pops the explicit outlet, then falls back to a parent or first root destination for direct entries. It cannot rely on implicit parent-outlet injection because the toolbar is outside the page outlet.

Focus moves after the outlet finishes changing its stack. Mobile menu controls use live expanded state, and closing a dialog restores the actual trigger element. Preserve these timing and element-reference constraints when changing retained pages or Ionic wrappers.

## Localization internals

LocalizedValue<T> is a scalar or read-only language map; current text, assets and URLs specialize it to string. `localized-value.ts` is the shared pure resolver, returning value, resolved language and fallback state. LocalizationService exposes it to the pure LocalizePipe and LocalizedLanguageDirective. Plain strings are literal; the former expression parser has been removed. Selected/default/configured-order fallback uses configured exact tags. Optional app.ui translates framework controls beyond built-in English/French. Preferences remain in appstractify.language and document language/title follow selection.

Image bundles resolve thumbnail/fullSrc/alt together; optional descriptions are taken only from that variant. The viewer interface receives resolved values and closes on a language change. Buttons resolve external targets at activation; links update href/hreflang reactively. Internal route targets remain scalar. Sentence/fragment array order is shared, so translations requiring different order need an authoring redesign rather than another expression language.

`localization.schema.json` validates the shared envelopes and each scalar kind. `localized-content.ts` performs configuration-aware inspection, used by both SchemaValidatorService and docs:check. Runtime deduplicated HEAD checks verify every referenced image variant; CLI filesystem checks verify fixtures on disk. Failures include source/property/language. Future media kinds must extend scalar validation/asset inspection without duplicating the resolver. See [ADR 0003](../adr/0003-localized-content-values.md) and [author syntax](../localization/localization-syntax.md).

## Actions and platform abstractions

`ActionHandlerService` registers built-in navigation and external destination handlers. Resolution returns a safe destination or an error; execution reports failures without logging sensitive URL details. Buttons execute actions. Internal hyperlinks instead use native Angular router links after destination resolution, preserving browser link semantics. External hyperlinks invoke the opener for ordinary clicks and keep browser behavior for modified clicks. Read [adding actions](adding-actions.md) before extending this contract.

`EXTERNAL_DESTINATION_OPENER` abstracts external opening; its default uses a new browser context with `noopener,noreferrer`. `IMAGE_VIEWER` abstracts image viewing; its default opens `WebImageViewerService` state, rendered as a native HTML dialog with controls. There is no implemented native replacement for either behavior. `NativeNavigationService` registers Capacitor hardware-Back handling; that adapter is not evidence of tested native packaging or overlay-priority behavior.

## Accessibility and contribution boundaries

Use semantic HTML and Ionic's accessible controls, supply localized names, preserve focus and native links, and keep diagnostics useful to authors. Heading checks and schemas find structural defects, not every WCAG issue. Test resize, keyboard, screen-reader and language behavior as applicable.

Use standalone components, signals/computed state, explicit types, existing utilities and the installed Ionic package conventions. This repository imports Ionic Angular components from `@ionic/angular`. Avoid application-specific dependencies, new general abstractions without a concrete use, or duplicated business logic in views.

Follow the [persistent development instructions](../../AGENTS.md), [adding components](adding-components.md), and [testing requirements](testing.md). The original decisions are recorded in [content engine ADR](../adr/0001-content-engine.md) and [Ionic shell ADR](../adr/0002-ionic-shell-navigation.md). The [implementation-status reference](../reference/implementation-status.md) describes current limits independently of earlier plans.
