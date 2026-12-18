import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonCard,
  IonCardContent,
  IonCol,
  IonGrid,
  IonItem,
  IonLabel,
  IonList,
  IonRow,
  IonRouterLink,
} from '@ionic/angular';

import { LocalizedLanguageDirective } from '../../core/directives/localized-language.directive';
import type { ComponentNode, SectionMenuDefinition } from '../../core/models/component.model';
import type { LocalizedAsset } from '../../core/models/localization.model';
import { LocalizePipe } from '../../core/pipes/localize.pipe';
import { LocalizationService } from '../../core/services/localization.service';
import { NavigationService } from '../../core/services/navigation.service';
import { SectionLoaderService } from '../../core/services/section-loader.service';
import { contentImagePath } from '../../core/utilities/content-paths';

import { ContentIconComponent } from './content-icon.component';

@Component({
  selector: 'app-section-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    LocalizedLanguageDirective,
    RouterLink,
    IonRouterLink,
    IonCard,
    IonCardContent,
    IonCol,
    IonGrid,
    IonItem,
    IonLabel,
    IonList,
    IonRow,
    LocalizePipe,
    ContentIconComponent,
  ],
  templateUrl: './section-menu.component.html',
})
export class SectionMenuComponent {
  readonly node = input.required<ComponentNode<SectionMenuDefinition>>();
  protected readonly localization = inject(LocalizationService);
  private readonly sections = inject(SectionLoaderService);
  private readonly navigation = inject(NavigationService);
  private readonly failedImages = signal<ReadonlySet<string>>(new Set());
  protected readonly layout = computed(() => this.node().definition.layout ?? 'cards');
  protected readonly items = computed(() => {
    const roots = this.sections.tree();
    const currentPath = this.node().sectionPath ?? this.navigation.path();
    const source = this.node().definition.source === 'root' ? roots : (this.sections.find(currentPath)?.sections ?? []);
    return source.filter((section) => section.path !== currentPath);
  });
  protected readonly label = computed(() =>
    this.node().definition.ariaLabel
      ? this.localization.text(this.node().definition.ariaLabel ?? '')
      : this.localization.ui(this.node().definition.source === 'root' ? 'exploreSections' : 'exploreChildren'),
  );

  protected imagePath(value: LocalizedAsset): string | undefined {
    const src = this.localization.text(value);
    return this.failedImages().has(src) ? undefined : contentImagePath(src);
  }

  protected imageFailed(value: LocalizedAsset): void {
    this.failedImages.update((images) => new Set([...images, this.localization.text(value)]));
  }
}
