# Adding actions

The author reference contains two supported actions: [navigate](../reference/actions/navigate.md) and [external](../reference/actions/external.md). A component's label, icon and color determine its presentation; an action's type and target determine its intended behavior.

## Understand both extension boundaries

`ActionDefinition` is an extensible base with string type and a string-or-language-map target. `ActionHandlerService` stores handlers by type and rejects duplicate registrations. A handler has these implemented methods:

```ts
interface ActionHandler {
  resolve(target: string): ActionDestination;
  execute(destination: { href: string; external: boolean }): void | Promise<unknown>;
}
```

`ActionDestination` is either `{ href: string; external: boolean; language?: string }` or `{ error: string }`. Resolve validates and normalizes data without performing the action; execute performs the allowed operation. Keep state changes out of a computed resolution path.

Registering a handler alone does **not** make a new action legal in built-in JSON. The `Action` union and the bundled `definitions.action` schema currently permit only `navigate` and `external`. Buttons, links and fragments reference that closed contract. Decide explicitly whether the new feature belongs in the built-in action union/schema or in a custom component with its own validated action contract.

Internal NavigateAction targets stay strings; ExternalAction accepts LocalizedUrl. ActionHandlerService resolves a scalar through LocalizationService before calling a handler, rejects unsafe inactive external variants, and marks external destination language for hreflang. Keep extension semantics explicit.

## Define semantics and targets

Specify accepted target formats, rejection rules, platform behavior, fallback/error behavior and whether the operation should have browser hyperlink semantics. Do not overload `target` with executable JavaScript or relax the HTTP(S) utility for a different feature. Add an explicit safe boundary for the new target domain.

For a deliberate built-in extension:

1. Add its TypeScript discriminant to `action.model.ts` and update the built-in union.
2. Update the shared action schema and any affected component/fragment contracts. Keep required fields and rejection behavior consistent; add optional fields only if both model and handler support them.
3. Register its handler once after the services it needs are available and before components resolve it. The current built-ins are registered in `ActionHandlerService`'s constructor.
4. Connect any platform capability through an interface/injection token rather than importing a native plugin directly into every view.
5. Verify each intended interaction surface independently, then publish its exact contract and examples.

## Preserve hyperlink behavior

Buttons call `execute`. `ActionLinkComponent` renders internal destinations as Angular `RouterLink` anchors; clicking such an anchor does **not** call the custom handler's `execute`. External destinations use a normal anchor with `target="_blank"` and `rel="noopener noreferrer"`. Only ordinary unmodified clicks go through action execution; modified clicks preserve browser behavior.

Therefore, a new action with arbitrary side effects is not automatically compatible with links merely because a handler can be registered. Design a suitable control or extend the interaction contract intentionally, and document compatible components. Test real anchor semantics, not only a service method. Section navigation cards derive links from the section index and do not accept arbitrary action objects. Image zoom uses `IMAGE_VIEWER`, not an action type.

## Errors, security and accessibility

Resolution errors should be readable and actionable, with source/property context. Execution failures are reported as `ACTION-001`; the service avoids including potentially sensitive exception URLs in its generic failure message. Keep credentials and tokens out of logs. Respect supported URL protocols and validation utilities; do not use `eval`, raw script URLs or unvalidated browser destinations.

Choose descriptive localized labels, retain the visible text in any accessible name, preserve focus, and represent disabled/unavailable interactions consistently. Native plugin availability and user cancellation need explicit handling when relevant; a successful browser test does not prove device behavior.

## Complete the contribution

Test valid and invalid targets, failure propagation, registration collisions, compatible components and platform adapters. Update the action property reference, complete examples, author guidance, accessibility/localization guidance and contributor documentation. Add a separate page under `docs/reference/actions/`; `docs:check` requires a page and full property table for each action type in the discriminated schema branches. The checker inspects each discriminated branch and its property table.

Run [targeted validation](testing.md), then the applicable shared checks. Keep a proposed action out of the active author reference until it exists and is tested. See [persistent maintenance requirements](../../AGENTS.md).
