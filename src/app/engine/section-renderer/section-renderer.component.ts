import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';

import { LocalizedLanguageDirective } from '../../core/directives/localized-language.directive';
import { LocalizePipe } from '../../core/pipes/localize.pipe';
import { LocalizationService } from '../../core/services/localization.service';
import { NavigationService } from '../../core/services/navigation.service';
import { SectionLoaderService, hasPageHeading } from '../../core/services/section-loader.service';
import { ContentDiagnosticsComponent } from '../application-shell/content-diagnostics.component';
import { ComponentRendererComponent } from '../component-renderer/component-renderer.component';

@Component({
  selector: 'app-section-renderer',
  imports: [
    LocalizedLanguageDirective,
    ComponentRendererComponent,
    LocalizePipe,
    RouterLink,
    IonContent,
    ContentDiagnosticsComponent,
  ],
  template: `
    <ion-content
      ><div class="section-body">
        @if (section(); as section) {
          <article
            [appLocalizedLanguage]="section.title"
            [attr.aria-label]="section.title | localize: localization.language()"
          >
            @if (section.error) {
              <h1 [appLocalizedLanguage]="section.title">{{ section.title | localize: localization.language() }}</h1>
              <p role="alert" [attr.lang]="localization.uiLanguage('unavailable')">
                {{ localization.ui('unavailable') }}
              </p>
            } @else {
              @if (!hasHeading()) {
                <h1 [appLocalizedLanguage]="section.title">{{ section.title | localize: localization.language() }}</h1>
              }
              <app-component-renderer [nodes]="section.components" />
            }
          </article>
        } @else {
          <h1 [attr.lang]="localization.uiLanguage('notFound')">{{ localization.ui('notFound') }}</h1>
          @if (sections.tree()[0]; as first) {
            <a [attr.lang]="localization.uiLanguage('returnHome')" [routerLink]="first.path">{{
              localization.ui('returnHome')
            }}</a>
          }
        }
        @if (navigation.path() === viewPath) {
          <app-content-diagnostics />
        }</div
    ></ion-content>
  `,
})
export class SectionRendererComponent {
  private readonly route = inject(ActivatedRoute);
  protected readonly viewPath = '/' + this.route.snapshot.url.map((segment) => segment.path).join('/');
  private readonly routePath: unknown = this.route.snapshot.data['sectionPath'];
  // Ionic retains pages in its stack; each view must keep its own section context.
  protected readonly section = computed(() => {
    this.sections.tree();
    return typeof this.routePath === 'string' ? this.sections.find(this.routePath) : undefined;
  });
  protected readonly navigation = inject(NavigationService);
  protected readonly sections = inject(SectionLoaderService);
  protected readonly localization = inject(LocalizationService);
  protected readonly hasHeading = computed(() => hasPageHeading(this.section()?.components ?? []));
}
