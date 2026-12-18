import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { LocalizedLanguageDirective } from '../../core/directives/localized-language.directive';
import type { ActionDefinition } from '../../core/models/action.model';
import type { LocalizedText } from '../../core/models/localization.model';
import { LocalizePipe } from '../../core/pipes/localize.pipe';
import { ActionHandlerService } from '../../core/services/action-handler.service';
import { ContentIssuesService } from '../../core/services/content-issues.service';
import { LocalizationService } from '../../core/services/localization.service';

@Component({
  selector: 'app-action-link',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LocalizedLanguageDirective, NgTemplateOutlet, RouterLink, LocalizePipe],
  template: `
    <ng-template #label><ng-content /></ng-template>
    @if (destination(); as destination) {
      @if (destination.external) {
        <a
          [appLocalizedLanguage]="ariaLabel() ?? textLanguage()"
          [href]="destination.href"
          [attr.hreflang]="destination.language"
          target="_blank"
          rel="noopener noreferrer"
          [attr.aria-label]="ariaLabel() ? (ariaLabel() | localize: localization.language()) : null"
          (click)="activateExternal($event)"
          ><ng-container *ngTemplateOutlet="label"
        /></a>
      } @else {
        <a
          [appLocalizedLanguage]="ariaLabel() ?? textLanguage()"
          [routerLink]="destination.href"
          [attr.aria-label]="ariaLabel() ? (ariaLabel() | localize: localization.language()) : null"
        >
          <ng-container *ngTemplateOutlet="label" />
        </a>
      }
    } @else {
      <span class="content-error"
        ><ng-container *ngTemplateOutlet="label" /> — {{ localization.ui('invalidAction') }}</span
      >
    }
  `,
})
export class ActionLinkComponent {
  readonly action = input.required<ActionDefinition>();
  readonly ariaLabel = input<LocalizedText>();
  readonly textLanguage = input<LocalizedText>();
  readonly source = input('content');
  readonly path = input('action.target');
  private readonly actions = inject(ActionHandlerService);
  private readonly issues = inject(ContentIssuesService);
  protected readonly localization = inject(LocalizationService);
  private readonly resolution = computed(() => this.actions.resolve(this.action()));
  protected readonly destination = computed(() => {
    const result = this.resolution();
    return 'error' in result ? undefined : result;
  });

  constructor() {
    effect(() => {
      const result = this.resolution();
      if ('error' in result)
        this.issues.report({
          severity: 'error',
          code: 'ACTION-001',
          source: this.source(),
          path: this.path(),
          message: result.error,
        });
    });
  }

  protected activateExternal(event: MouseEvent): void {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    void this.actions.execute(this.action(), this.source(), this.path());
  }
}
