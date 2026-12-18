import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';

import { LocalizedLanguageDirective } from '../../core/directives/localized-language.directive';
import type { ComponentNode, HeadingDefinition } from '../../core/models/component.model';
import { LocalizePipe } from '../../core/pipes/localize.pipe';
import { LocalizationService } from '../../core/services/localization.service';

@Component({
  selector: 'app-heading',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LocalizedLanguageDirective, LocalizePipe],
  templateUrl: './heading.component.html',
})
export class HeadingComponent {
  readonly node = input.required<ComponentNode<HeadingDefinition>>();
  protected readonly localization = inject(LocalizationService);
}
