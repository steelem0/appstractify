# Adding a rendering component

Content authors use the [existing component library](../components/README.md). This contributor recipe describes extending the framework; `notice` below is a proposed example and is **not a currently registered authoring component**.

## Define the contract first

Choose a generic responsibility that works across applications. A notice should display supplied text, not load a museum collection or navigate to a hard-coded route. Specify semantics, supported fields, defaults, localization and error behavior before implementation.

For example, an extension contract in `src/app/core/models/notice.model.ts` could be:

```ts
import type { ContentComponent } from './component.model';
import type { LocalizedText } from './localization.model';

export interface NoticeDefinition extends ContentComponent {
  type: 'notice';
  text: LocalizedText;
}
```

Use a discriminated type and explicit fields. If incorporating the component into the built-in library, update the built-in `ComponentDefinition` union and imports as well. A separate registered extension can use `ContentComponent` without pretending to be an existing built-in union member.

## Add the JSON Schema

Add a `notice` definition alongside the other definitions in `components.schema.json`, with the same shared-property constraints. A complete candidate definition is shown below as contributor schema data, not as supported application JSON:

```json data
{
  "type": "object",
  "additionalProperties": false,
  "required": ["type", "text"],
  "properties": {
    "type": { "const": "notice" },
    "id": { "type": "string", "pattern": "^[a-zA-Z][a-zA-Z0-9_-]*$" },
    "ariaLabel": { "$ref": "urn:appstractify:localization#/definitions/text" },
    "text": { "$ref": "urn:appstractify:localization#/definitions/text" }
  }
}
```

An interface's optional inherited `children` field does not require a leaf schema to accept children. Reject unsupported properties with `additionalProperties: false`. Defaults in schema annotations do not automatically mutate content: implement the displayed default in the view or derived state. If the new component composes children, validate the child array structurally and let registry recursion validate each registered child type, matching card/container.

## Render the validated node

An illustrative standalone view at `src/app/components/feedback/notice.component.ts` is:

```ts
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import type { ComponentNode } from '../../core/models/component.model';
import type { NoticeDefinition } from '../../core/models/notice.model';
import { LocalizePipe } from '../../core/pipes/localize.pipe';
import type { ContentView } from '../../core/services/component-registry.service';
import { LocalizationService } from '../../core/services/localization.service';

@Component({
  selector: 'app-notice',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LocalizePipe],
  template: `
    <aside [attr.aria-label]="node().definition.ariaLabel
      ? (node().definition.ariaLabel | localize: localization.language()) : null">
      <p>{{ node().definition.text | localize: localization.language() }}</p>
    </aside>
  `,
})
export class NoticeComponent implements ContentView<NoticeDefinition> {
  readonly node = input.required<ComponentNode<NoticeDefinition>>();
  protected readonly localization = inject(LocalizationService);
}
```

Choose the semantic element for the actual purpose; a static notice should not become an assertive live alert just to sound important. Render text through interpolation and the localization pipe; use LocalizedLanguageDirective on text/names so fallback language is exposed. Do not accept arbitrary HTML, run executable strings, or localize structural properties. If children are supported, render the validated `node().children` with `ComponentRendererComponent` rather than passing raw unknown JSON into templates.

## Register once

Import the view in `src/app/components/register-components.ts` and add one registration using its new bundled definition:

```ts
registry.register({ type: 'notice', component: NoticeComponent, schema: schema('notice') });
```

The existing initializer calls `registerComponents` before loading content. Do not add a renderer switch case, another app initializer, or a content-specific import into the registry service. A separately packaged extension may supply its own schema object; the schema still must be available before parsing its content.

For new asset fields, use LocalizedAsset and the central resolver; add the appropriate scalar path/URL rules and all-variant content/existence checks. Do not reuse image-only path validation for documents or recordings. UI/accessibility strings use LocalizedText. See [ADR 0003](../adr/0003-localized-content-values.md).

## Verify and document the feature

Add a complete valid author example and meaningful tests for required properties, defaults, unknown fields, localized display/labels and invalid input. If nesting is supported, test recursion and sibling identities; if interaction exists, test keyboard behavior, safe action resolution and focus. Reuse existing helpers rather than duplicating URL validation or parsing.

Create the component guide using the same sections as the nine current guides: minimal example, rendered result, complete property table including shared properties, common/advanced examples, localization, accessibility, mistakes/corrections and related components. Update the component index, relevant references and examples. The documentation checker derives registered types from literal registrations and requires the matching schema/guide; change the checker deliberately if adopting a different registry syntax or external schema organization.

Run [the relevant checks](testing.md), including `npm run docs:check`. Proposed contributor snippets are not installed framework features; once implemented, replace proposal language with tested author examples. No component is complete until contract, schema, docs, fixtures, accessibility/localization guidance and tests agree, as required by [AGENTS.md](../../AGENTS.md).
