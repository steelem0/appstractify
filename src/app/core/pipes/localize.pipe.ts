import { Pipe, inject } from '@angular/core';
import type { PipeTransform } from '@angular/core';

import type { LocalizedText } from '../models/localization.model';
import { LocalizationService } from '../services/localization.service';

@Pipe({ name: 'localize', pure: true })
export class LocalizePipe implements PipeTransform {
  private readonly localization = inject(LocalizationService);

  transform(value: LocalizedText | undefined, language: string): string {
    return this.localization.text(value, language);
  }
}
