import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';

import type { RenderNode } from '../../core/models/component.model';
import { ComponentRegistryService } from '../../core/services/component-registry.service';
import { LocalizationService } from '../../core/services/localization.service';

@Component({
  selector: 'app-component-renderer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgComponentOutlet],
  template: `
    @for (node of nodes(); track node.key) {
      @if (node.definition; as definition) {
        @if (registry.resolve(definition.type); as component) {
          <ng-container *ngComponentOutlet="component; inputs: { node: node }" />
        }
      } @else {
        <p class="content-error" role="note" [attr.lang]="localization.uiLanguage('unavailable')">
          {{ localization.ui('unavailable') }}
        </p>
      }
    }
  `,
})
export class ComponentRendererComponent {
  readonly nodes = input.required<readonly RenderNode[]>();
  protected readonly registry = inject(ComponentRegistryService);
  protected readonly localization = inject(LocalizationService);
}
