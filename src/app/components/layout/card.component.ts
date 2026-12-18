import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { IonCard, IonCardHeader, IonCardContent } from '@ionic/angular';

import { LocalizedLanguageDirective } from '../../core/directives/localized-language.directive';
import type { CardDefinition, ComponentNode } from '../../core/models/component.model';
import { LocalizePipe } from '../../core/pipes/localize.pipe';
import { LocalizationService } from '../../core/services/localization.service';
import { ComponentRendererComponent } from '../../engine/component-renderer/component-renderer.component';

@Component({
  selector: 'app-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    LocalizedLanguageDirective,
    IonCard,
    IonCardHeader,
    IonCardContent,
    LocalizePipe,
    ComponentRendererComponent,
  ],
  template: `
    <ion-card
      [appLocalizedLanguage]="node().definition.ariaLabel"
      [attr.aria-label]="
        node().definition.ariaLabel ? (node().definition.ariaLabel | localize: localization.language()) : null
      "
    >
      @if (node().definition.title; as title) {
        <ion-card-header
          ><p class="card-title" [appLocalizedLanguage]="title">
            {{ title | localize: localization.language() }}
          </p></ion-card-header
        >
      }
      <ion-card-content><app-component-renderer [nodes]="node().children" /></ion-card-content>
    </ion-card>
  `,
})
export class CardComponent {
  readonly node = input.required<ComponentNode<CardDefinition>>();
  protected readonly localization = inject(LocalizationService);
}
