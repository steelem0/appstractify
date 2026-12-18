import type { ElementRef } from '@angular/core';
import { ChangeDetectionStrategy, Component, afterRenderEffect, inject, signal, viewChild } from '@angular/core';

import { WebImageViewerService } from '../../core/platform/image-viewer';
import { ContentIssuesService } from '../../core/services/content-issues.service';
import { LocalizationService } from '../../core/services/localization.service';

@Component({
  selector: 'app-image-viewer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog
      #dialog
      class="image-viewer"
      [attr.lang]="localization.uiLanguage('viewer')"
      [attr.aria-label]="localization.ui('viewer')"
      (cancel)="close()"
      (close)="viewer.close()"
    >
      <div class="viewer-toolbar">
        <button type="button" [attr.lang]="localization.uiLanguage('close')" (click)="close()">
          {{ localization.ui('close') }}
        </button>
        <button
          type="button"
          [attr.lang]="localization.uiLanguage('zoomOut')"
          (click)="zoomOut()"
          [disabled]="zoom() <= 1"
        >
          {{ localization.ui('zoomOut') }}
        </button>
        <button
          type="button"
          [attr.lang]="localization.uiLanguage('zoomIn')"
          (click)="zoomIn()"
          [disabled]="zoom() >= 4"
        >
          {{ localization.ui('zoomIn') }}
        </button>
        <output aria-live="polite">{{ zoom() * 100 }}%</output>
      </div>
      <div class="viewer-viewport" tabindex="0" [attr.aria-label]="localization.ui('viewer')">
        @if (viewer.image(); as image) {
          <img
            [src]="image.src"
            [alt]="image.alt"
            [attr.lang]="image.language"
            [style.width.%]="zoom() * 100"
            (error)="imageFailed()"
          />
        }
      </div>
    </dialog>
  `,
})
export class ImageViewerComponent {
  private readonly issues = inject(ContentIssuesService);
  protected readonly viewer = inject(WebImageViewerService);
  protected readonly localization = inject(LocalizationService);
  protected readonly zoom = signal(1);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterRenderEffect(() => {
      const dialog = this.dialog().nativeElement;
      if (this.viewer.image() && !dialog.open) {
        this.zoom.set(1);
        dialog.showModal();
      } else if (!this.viewer.image() && dialog.open) {
        dialog.close();
      }
    });
  }

  protected imageFailed(): void {
    const image = this.viewer.image();
    this.issues.report({
      severity: 'warning',
      code: 'IMAGE-LOAD',
      source: 'image viewer',
      path: 'src' + (image?.language ? '.' + image.language : ''),
      message: 'The full image could not be loaded.',
    });
    this.close();
  }

  protected close(): void {
    this.dialog().nativeElement.close();
    this.viewer.close();
  }

  protected zoomIn(): void {
    this.zoom.update((zoom) => Math.min(4, zoom + 0.5));
  }
  protected zoomOut(): void {
    this.zoom.update((zoom) => Math.max(1, zoom - 0.5));
  }
}
