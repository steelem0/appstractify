import { Directive, computed, inject, input } from '@angular/core';

import type { LocalizedText } from '../models/localization.model';
import { LocalizationService } from '../services/localization.service';

@Directive({ selector: '[appLocalizedLanguage]', host: { '[attr.lang]': 'language()' } })
export class LocalizedLanguageDirective {
  readonly appLocalizedLanguage = input<LocalizedText>();
  private readonly localization = inject(LocalizationService);
  protected readonly language = computed(
    () => this.localization.resolve(this.appLocalizedLanguage()).language ?? this.localization.language(),
  );
}
