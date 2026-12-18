import { DOCUMENT } from '@angular/common';
import { Component, ElementRef, computed, effect, inject, linkedSignal, signal, viewChild } from '@angular/core';
import { Title } from '@angular/platform-browser';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonMenu,
  IonMenuToggle,
  IonRouterOutlet,
  IonSplitPane,
  IonTitle,
  IonToolbar,
  NavController,
} from '@ionic/angular';

import { ImageViewerComponent } from '../../components/media/image-viewer.component';
import { ContentIconComponent } from '../../components/navigation/content-icon.component';
import { SectionNavigationComponent } from '../../components/navigation/section-navigation.component';
import { LocalizedLanguageDirective } from '../../core/directives/localized-language.directive';
import { LocalizePipe } from '../../core/pipes/localize.pipe';
import { AppConfigService } from '../../core/services/app-config.service';
import { ContentIssuesService } from '../../core/services/content-issues.service';
import { LocalizationService } from '../../core/services/localization.service';
import { NavigationService } from '../../core/services/navigation.service';
import { SectionLoaderService } from '../../core/services/section-loader.service';
import { contentImagePath } from '../../core/utilities/content-paths';

import { ContentDiagnosticsComponent } from './content-diagnostics.component';

@Component({
  selector: 'app-application-shell',
  imports: [
    LocalizedLanguageDirective,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonMenu,
    IonMenuToggle,
    IonRouterOutlet,
    IonSplitPane,
    IonTitle,
    IonToolbar,
    LocalizePipe,
    SectionNavigationComponent,
    ImageViewerComponent,
    ContentIconComponent,
    ContentDiagnosticsComponent,
  ],
  templateUrl: './application-shell.component.html',
  styles: ':host { display: block; height: 100%; }',
})
export class ApplicationShellComponent {
  protected readonly app = inject(AppConfigService);
  protected readonly sections = inject(SectionLoaderService);
  protected readonly localization = inject(LocalizationService);
  protected readonly navigation = inject(NavigationService);
  protected readonly menuOpen = signal(false);
  private readonly logoValue = computed(() => this.localization.text(this.app.config()?.logo));
  protected readonly logoFailed = linkedSignal({ source: this.logoValue, computation: () => false });
  protected readonly logo = computed(() => {
    const logo = this.logoValue();
    return logo && !this.logoFailed() ? contentImagePath(logo) : undefined;
  });
  private readonly document = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly outlet = viewChild(IonRouterOutlet);
  private readonly navController = inject(NavController);
  private readonly issues = inject(ContentIssuesService);
  private readonly menuTrigger = viewChild<unknown, ElementRef<HTMLIonButtonElement>>('menuTrigger', {
    read: ElementRef,
  });
  private focusAfterNavigation = false;

  constructor() {
    effect(() => {
      const language = this.localization.language();
      const config = this.app.config();
      const section = this.navigation.current();
      this.title.setTitle(
        [
          section ? this.localization.text(section.title, language) : '',
          config ? this.localization.text(config.name, language) : 'Appstractify',
        ]
          .filter(Boolean)
          .join(' · '),
      );
    });
  }

  protected pageChanged(): void {
    // Wait for Ionic to hide the leaving page before moving focus to the landmark.
    if (this.menuOpen()) this.focusAfterNavigation = true;
    else queueMicrotask(() => this.focusContent());
  }

  protected menuWillOpen(): void {
    this.menuOpen.set(true);
  }

  protected menuDidClose(): void {
    this.menuOpen.set(false);
    // Ionic releases its focus trap after emitting ionDidClose.
    queueMicrotask(() => {
      if (this.focusAfterNavigation) {
        this.focusAfterNavigation = false;
        this.focusContent();
      } else {
        const trigger = this.menuTrigger()?.nativeElement.shadowRoot?.querySelector('button');
        if (trigger?.getClientRects().length) trigger.focus();
        else this.focusContent();
      }
    });
  }

  protected async back(fallback: string): Promise<void> {
    try {
      // The shared toolbar is outside the outlet's injector, so address its stack explicitly.
      const outlet = this.outlet();
      if (outlet?.canGoBack()) await outlet.pop();
      else await this.navController.navigateBack(fallback);
    } catch {
      this.issues.report({
        severity: 'error',
        code: 'NAVIGATION-BACK',
        source: 'application shell',
        path: 'navigation.back',
        message: 'Back navigation could not be completed.',
      });
    }
  }

  protected skip(event: Event): void {
    event.preventDefault();
    this.focusContent();
  }

  private focusContent(): void {
    this.document.getElementById('main-content')?.focus();
  }
}
