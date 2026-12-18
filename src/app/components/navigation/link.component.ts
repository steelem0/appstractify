import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';

import type { ComponentNode, LinkDefinition } from '../../core/models/component.model';
import { LocalizePipe } from '../../core/pipes/localize.pipe';
import { LocalizationService } from '../../core/services/localization.service';

import { ActionLinkComponent } from './action-link.component';

@Component({
  selector: 'app-link',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LocalizePipe, ActionLinkComponent],
  template: `
    <app-action-link
      [action]="node().definition.action"
      [textLanguage]="node().definition.text"
      [ariaLabel]="node().definition.ariaLabel"
      [source]="node().source"
      [path]="node().path + '.action.target'"
    >
      {{ node().definition.text | localize: localization.language() }}
    </app-action-link>
  `,
})
export class LinkComponent {
  readonly node = input.required<ComponentNode<LinkDefinition>>();
  protected readonly localization = inject(LocalizationService);
}
