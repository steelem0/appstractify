import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { IonButton } from '@ionic/angular';

import { LocalizedLanguageDirective } from '../../core/directives/localized-language.directive';
import type { ButtonDefinition, ComponentNode } from '../../core/models/component.model';
import { LocalizePipe } from '../../core/pipes/localize.pipe';
import { ActionHandlerService } from '../../core/services/action-handler.service';
import { ContentIssuesService } from '../../core/services/content-issues.service';
import { LocalizationService } from '../../core/services/localization.service';

import { ContentIconComponent } from './content-icon.component';

@Component({
  selector: 'app-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LocalizedLanguageDirective, LocalizePipe, IonButton, ContentIconComponent],
  template: `
    <ion-button
      type="button"
      [appLocalizedLanguage]="node().definition.ariaLabel ?? node().definition.text"
      class="content-button"
      [color]="node().definition.color ?? 'primary'"
      [fill]="node().definition.fill ?? 'solid'"
      [size]="node().definition.size ?? 'default'"
      [expand]="node().definition.expand"
      [shape]="node().definition.shape"
      [disabled]="node().definition.disabled === true || invalid()"
      [attr.aria-label]="
        node().definition.ariaLabel ? (node().definition.ariaLabel | localize: localization.language()) : null
      "
      (click)="actions.execute(node().definition.action, node().source, node().path + '.action.target')"
    >
      @if (node().definition.icon; as icon) {
        <app-content-icon [slot]="node().definition.iconPosition ?? 'start'" [name]="icon" />
      }
      <span [appLocalizedLanguage]="node().definition.text">{{
        node().definition.text | localize: localization.language()
      }}</span>
    </ion-button>
    @if (invalid()) {
      <span class="content-error">{{ localization.ui('invalidAction') }}</span>
    }
  `,
})
export class ButtonComponent {
  readonly node = input.required<ComponentNode<ButtonDefinition>>();
  protected readonly actions = inject(ActionHandlerService);
  protected readonly localization = inject(LocalizationService);
  private readonly issues = inject(ContentIssuesService);
  private readonly resolution = computed(() => this.actions.resolve(this.node().definition.action));
  protected readonly invalid = computed(() => 'error' in this.resolution());

  constructor() {
    effect(() => {
      const result = this.resolution();
      if ('error' in result)
        this.issues.report({
          severity: 'error',
          code: 'ACTION-001',
          source: this.node().source,
          path: `${this.node().path}.action.target`,
          message: result.error,
        });
    });
  }
}
