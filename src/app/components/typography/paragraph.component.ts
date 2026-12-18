import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';

import { LocalizedLanguageDirective } from '../../core/directives/localized-language.directive';
import type { ComponentNode, ParagraphDefinition } from '../../core/models/component.model';
import { LocalizePipe } from '../../core/pipes/localize.pipe';
import { LocalizationService } from '../../core/services/localization.service';

import { FormattedTextComponent } from './formatted-text.component';

@Component({
  selector: 'app-paragraph',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LocalizedLanguageDirective, LocalizePipe, FormattedTextComponent],
  template: `
    <p
      [appLocalizedLanguage]="node().definition.ariaLabel ?? node().definition.text"
      [attr.aria-label]="
        node().definition.ariaLabel ? (node().definition.ariaLabel | localize: localization.language()) : null
      "
    >
      @if (node().definition.text !== undefined) {
        <span
          [appLocalizedLanguage]="node().definition.text"
          [textContent]="node().definition.text | localize: localization.language()"
        ></span>
      } @else {
        @for (sentence of node().definition.sentences; track $index) {
          <span [textContent]="$first ? '' : ' '"></span
          ><app-formatted-text
            [part]="sentence"
            [source]="node().source"
            [path]="node().path + '.sentences[' + $index + ']'"
          />
        }
      }
    </p>
  `,
})
export class ParagraphComponent {
  readonly node = input.required<ComponentNode<ParagraphDefinition>>();
  protected readonly localization = inject(LocalizationService);
}
