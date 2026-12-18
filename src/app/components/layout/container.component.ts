import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';

import { LocalizedLanguageDirective } from '../../core/directives/localized-language.directive';
import type { ComponentNode, ContainerDefinition } from '../../core/models/component.model';
import { LocalizePipe } from '../../core/pipes/localize.pipe';
import { LocalizationService } from '../../core/services/localization.service';
import { ComponentRendererComponent } from '../../engine/component-renderer/component-renderer.component';

@Component({
  selector: 'app-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LocalizedLanguageDirective, ComponentRendererComponent, LocalizePipe],
  template: `
    <div
      class="component-container"
      [appLocalizedLanguage]="node().definition.ariaLabel"
      [attr.role]="node().definition.ariaLabel ? 'group' : null"
      [attr.aria-label]="
        node().definition.ariaLabel ? (node().definition.ariaLabel | localize: localization.language()) : null
      "
    >
      <app-component-renderer [nodes]="node().children" />
    </div>
  `,
})
export class ContainerComponent {
  readonly node = input.required<ComponentNode<ContainerDefinition>>();
  protected readonly localization = inject(LocalizationService);
}
