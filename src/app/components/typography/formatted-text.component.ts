import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';

import { LocalizedLanguageDirective } from '../../core/directives/localized-language.directive';
import type { TextPart } from '../../core/models/text-formatting.model';
import { LocalizePipe } from '../../core/pipes/localize.pipe';
import { LocalizationService } from '../../core/services/localization.service';
import { ActionLinkComponent } from '../navigation/action-link.component';

@Component({
  selector: 'app-formatted-text',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LocalizedLanguageDirective, NgTemplateOutlet, LocalizePipe, ActionLinkComponent],
  templateUrl: './formatted-text.component.html',
  styles: ':host { display: inline; }',
})
export class FormattedTextComponent {
  readonly part = input.required<TextPart>();
  readonly source = input.required<string>();
  readonly path = input.required<string>();
  protected readonly localization = inject(LocalizationService);
  protected readonly action = computed(() => {
    const part = this.part();
    return 'action' in part ? part.action : undefined;
  });
  protected readonly ariaLabel = computed(() => {
    const part = this.part();
    return 'ariaLabel' in part ? part.ariaLabel : undefined;
  });
}
