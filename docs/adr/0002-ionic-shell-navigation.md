# Ionic shell and shared navigation metadata

Status: accepted

## Context

The content engine already loads, validates and indexes the complete section tree. A polished application shell and navigation cards should present that tree without introducing another navigation configuration or rebuilding the engine.

## Decisions and reasons

- Extend the existing section definition/node with optional description, icon and image metadata. Both the drawer and registry-based `section-menu` consume those same nodes. New section references automatically become destinations in every applicable presentation.
- Register `section-menu` as an ordinary content component with its own schema. Its root/children sources and cards/grid/list presentations remain content-driven. Put the owning section path on render nodes and propagate it recursively. This avoids relying on global navigation when a menu is nested or its page is retained off-screen.
- Adopt Ionic's split pane, menu, accordions, grid and router outlet rather than implementing custom drawer or stack behavior. Keep a single header/main landmark outside the outlet. Section pages own their scrollable `ion-content` and retain their own route data. This supersedes the ordinary Angular outlet choice in ADR 0001. Ionic route hosts use default change detection; reusable content views remain OnPush.
- Move focus after `stackDidChange`, when the departing page has been hidden. Menu dismissal restores the hamburger trigger, while destination selection focuses main content. Language changes do not move focus or rebuild the stack.
- Compose the hamburger from `ion-menu-toggle` and `ion-button`. In the installed Ionic version, the menu-button component snapshots its accessible label, while ion-button observes live ARIA changes. The composition preserves standard menu behavior and reactive localization without mutating Ionic's internal DOM.
- The shared toolbar is outside the outlet's injector. Its Ionic back button therefore addresses the outlet's public `canGoBack`/`pop` API explicitly and uses `NavController.navigateBack` for direct-link fallback. This preserves actual stack history while retaining useful parent/first-section fallback destinations.
- Use native anchors around Ionic menu rows. This keeps live localized names and `aria-current` on the actual hyperlink; the installed ion-item only forwards a subset of ARIA attributes to its internal link. Parent accordions expand independently and expose an overview destination inside each branch.
- Copy Ionicons SVG assets through Angular's existing asset pipeline and validate names against the packaged manifest. This supports arbitrary installed icon names from JSON, with a folder fallback, without bundling every SVG string into JavaScript or maintaining an application-specific registration table.
- Centralize default colours, spacing, type and geometry in CSS tokens. Shared styles consume them; Ionic retains its component interaction/platform behavior. Navigation images and logos are decorative beside equivalent text labels. Future theme configuration can map onto these tokens without changing content views.

## Consequences and limits

Ionic retains pages, so every cached section view must remain bound to its own route rather than a global current-section signal. Hidden pages remain outside the accessibility tree. Content is still loaded eagerly; this iteration adds no remote content, theme editor, native image viewer, or JSON accordion component.

The drawer supports standard Ionic dismissal and gestures. Browser automation exercises mobile/tablet/desktop layouts, keyboard navigation, focus, metadata updates, locale changes, history and errors. Physical iOS/Android devices, VoiceOver/TalkBack, real touch gestures and platform-specific back integration still require manual verification. Automated checks are not a WCAG conformance claim.

References: [Ionic layout structure](https://ionicframework.com/docs/layout/structure), [Ionic Angular navigation](https://ionicframework.com/docs/angular/navigation), [Ionic menu](https://ionicframework.com/docs/api/menu).

Localization update: section images and application logos now accept shared strings or language maps under [ADR 0003](0003-localized-content-values.md). The route hierarchy and icon identifiers remain language-independent.
