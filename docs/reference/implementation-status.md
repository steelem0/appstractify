# Implemented behavior and differences from plans

This page records current boundaries. The active references describe behavior that exists in the inspected repository; the [roadmap](../roadmap.md) contains future capabilities.

| Topic | Current implementation | Difference or limit |
| --- | --- | --- |
| Localization | Shared strings or configured language maps for text, images, URLs and accessibility; optional UI translations | Legacy inline expressions are no longer evaluated; sentence/fragment order remains shared |
| Content library | Nine registered types | Sentence/fragment/icon helpers are not additional content types |
| Actions | navigate and external on buttons, links and fragments | Generated menus derive router links; there is no per-card action configuration |
| Appearance | Neutral light theme, JSON component presentation | No theme.json loader, automatic dark theme or Studio |
| Image viewing | Web dialog with button zoom and scroll, 100–400% | No native plugin, tested native pinch zoom, gallery or general media player |
| Native identity | capacitor.config.ts still has starter appId/name | JSON app.name/version do not configure native identity/release versions |
| Native projects | Capacitor core/CLI/app utilities present | Android/iOS packages/projects, signing and stores are not configured or verified |
| Routes | Startup-generated canonical paths and Ionic retained pages | Hosting needs an SPA fallback; native universal links are not configured |
| Content loading | All referenced local JSON eagerly loaded at initialization | Save/reload to update content; no remote CMS or live content subscription |
| Editor schemas | App/section schemas can be associated with files | Child component items are intentionally validated via the runtime registry; editor completion is incomplete |
| Accessibility | Semantic components, labels, focus, reflow and diagnostics | Schema checks do not judge meaningful wording or establish WCAG conformance |
| Main landmarks | Shared `main#main-content` plus Ionic page content | Chromium exposes a nested `ion-content` with `role="main"`; the earlier single-main intent is not fully achieved and needs a framework accessibility follow-up |
| Heading generation | Auto level-1 title unless a direct level-1 component exists | A nested level-1 heading does not suppress the generated title |
| Identities | Component id is a sibling rendering identity | Not an HTML id, deep link, variable or cross-file reference |
| Labels | ariaLabel accepted on all built-ins | Its target/semantics vary; decorative images ignore it, and card labels do not create headings/groups |
| External URLs | Runtime HTTP(S) parsing; schema prefix uses lowercase http/https | Author lowercase schemes; credentials/control characters are rejected at interaction resolution |
| Native Back | Existing adapter follows browser history; toolbar uses Ionic stack/fallback | Physical back/overlay-priority interactions still need device review |

## Validation and tooling boundaries

The documentation checker validates examples, property coverage, local references, links and shared resolver cases. It is not a visual, translation-quality, browser-compatibility or assistive-technology audit. Runtime validation checks all localized variants and uses deduplicated HEAD requests for image existence; hosts that cannot verify HEAD requests report ASSET-CHECK. Runtime content is checked after the bundle is built; `npm run build` alone does not read every JSON asset as content.

The default content image uses lazy loading even when it becomes the largest visible image; Angular can report an LCP advisory. Production builds also retain the existing AJV CommonJS and older Browserslist-target warnings. These are distinct from JSON validation failures.

The repository does not declare a distribution license. Resolve project licensing before redistribution; example text/diagrams are original teaching content and Ionicons remains a dependency with its own package license.
