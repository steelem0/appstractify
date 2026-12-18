import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';

import { LocalizedLanguageDirective } from '../../core/directives/localized-language.directive';
import type { ComponentNode, DividerDefinition } from '../../core/models/component.model';
import { LocalizePipe } from '../../core/pipes/localize.pipe';
import { LocalizationService } from '../../core/services/localization.service';

@Component({
  selector: 'app-divider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LocalizedLanguageDirective, LocalizePipe],
  template: `<hr
    [appLocalizedLanguage]="node().definition.ariaLabel"
    [attr.aria-label]="
      node().definition.ariaLabel ? (node().definition.ariaLabel | localize: localization.language()) : null
    "
  />`,
})
export class DividerComponent {
  readonly node = input.required<ComponentNode<DividerDefinition>>();
  protected readonly localization = inject(LocalizationService);
}
