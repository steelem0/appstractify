import { ChangeDetectionStrategy, Component, inject, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonAccordion, IonAccordionGroup, IonItem, IonLabel, IonList, IonMenuToggle } from '@ionic/angular';

import { LocalizedLanguageDirective } from '../../core/directives/localized-language.directive';
import type { SectionNode } from '../../core/models/section.model';
import { LocalizePipe } from '../../core/pipes/localize.pipe';
import { LocalizationService } from '../../core/services/localization.service';
import { NavigationService } from '../../core/services/navigation.service';

import { ContentIconComponent } from './content-icon.component';

@Component({
  selector: 'app-section-navigation',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    LocalizedLanguageDirective,
    RouterLink,
    LocalizePipe,
    ContentIconComponent,
    IonAccordion,
    IonAccordionGroup,
    IonItem,
    IonLabel,
    IonList,
    IonMenuToggle,
  ],
  templateUrl: './section-navigation.component.html',
})
export class SectionNavigationComponent {
  readonly sections = input.required<readonly SectionNode[]>();
  protected readonly localization = inject(LocalizationService);
  protected readonly navigation = inject(NavigationService);
  protected readonly expanded = linkedSignal(() => {
    const current = this.navigation.path();
    return this.sections()
      .filter(
        (section) => section.sections.length && (current === section.path || current.startsWith(`${section.path}/`)),
      )
      .map((section) => section.path);
  });

  protected expansionChanged(event: CustomEvent<{ value?: string | string[] | null }>, path: string): void {
    event.stopPropagation();
    const value = event.detail.value;
    const open = Array.isArray(value) ? value.includes(path) : value === path;
    this.expanded.update((paths) => (open ? [...new Set([...paths, path])] : paths.filter((entry) => entry !== path)));
  }
}
