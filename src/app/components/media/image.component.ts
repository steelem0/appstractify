import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal } from '@angular/core';

import type { ComponentNode, ImageDefinition } from '../../core/models/component.model';
import { IMAGE_VIEWER } from '../../core/platform/image-viewer';
import { ContentIssuesService } from '../../core/services/content-issues.service';
import { LocalizationService } from '../../core/services/localization.service';
import { contentImagePath } from '../../core/utilities/content-paths';

@Component({
  selector: 'app-image',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <figure>
      @if (failed() || !src()) {
        @if (!node().definition.decorative) {
          <p class="content-error" role="status" [attr.lang]="localization.uiLanguage('imageUnavailable')">
            {{ localization.ui('imageUnavailable') }} —
            <span [attr.lang]="image().alt.language">{{ image().alt.value }}</span>
          </p>
        }
      } @else if (zoomable()) {
        <button
          type="button"
          class="image-trigger"
          (click)="open()"
          [attr.lang]="image().ariaLabel.language ?? image().alt.language ?? image().language"
          [attr.aria-label]="triggerLabel()"
        >
          <img
            [src]="src()"
            [alt]="image().alt.value"
            [attr.lang]="image().alt.language ?? image().language"
            loading="lazy"
            (error)="onError()"
          />
        </button>
      } @else {
        <img
          [src]="src()"
          [alt]="image().alt.value ?? ''"
          [attr.lang]="image().ariaLabel.language ?? image().alt.language ?? image().language"
          [attr.aria-hidden]="node().definition.decorative ? 'true' : null"
          [attr.aria-label]="node().definition.decorative ? null : image().ariaLabel.value"
          loading="lazy"
          (error)="onError()"
        />
      }
      @if (image().caption.value; as caption) {
        <figcaption [attr.lang]="image().caption.language ?? image().language">{{ caption }}</figcaption>
      }
    </figure>
  `,
})
export class ImageComponent {
  readonly node = input.required<ComponentNode<ImageDefinition>>();
  protected readonly localization = inject(LocalizationService);
  private readonly viewer = inject(IMAGE_VIEWER);
  private readonly issues = inject(ContentIssuesService);
  protected readonly image = computed(() => this.localization.image(this.node().definition));
  protected readonly triggerLabel = computed(() => {
    const image = this.image();
    if (image.ariaLabel.value !== undefined) return image.ariaLabel.value;
    const language = image.alt.language ?? image.language ?? this.localization.language();
    const alt = image.alt.value ?? '';
    // Avoid mixing a fallback control prefix with a description in another language.
    return this.localization.uiLanguage('viewImage', language) === language
      ? this.localization.ui('viewImage', language) + ': ' + alt
      : alt;
  });
  protected readonly src = computed(() => {
    const src = this.image().src;
    return src ? contentImagePath(src) : undefined;
  });
  protected readonly failed = linkedSignal({ source: this.src, computation: () => false });
  protected readonly zoomable = computed(
    () => !this.node().definition.decorative && this.node().definition.zoom !== false,
  );

  protected open(): void {
    const image = this.image();
    const path = image.fullSrc ?? image.src;
    const src = path ? contentImagePath(path) : undefined;
    if (src && !this.node().definition.decorative)
      this.viewer.open({ src, alt: image.alt.value ?? '', language: image.alt.language ?? image.language });
  }

  protected onError(): void {
    this.failed.set(true);
    this.issues.report({
      severity: 'warning',
      code: 'IMAGE-LOAD',
      source: this.node().source,
      path: `${this.node().path}.src${this.image().language ? '.' + this.image().language : ''}`,
      message: `Image could not be loaded: ${this.image().src}.`,
    });
  }
}
