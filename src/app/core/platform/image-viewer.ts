import { InjectionToken, Injectable, inject, linkedSignal } from '@angular/core';

import { LocalizationService } from '../services/localization.service';

export interface ImageViewRequest {
  src: string;
  alt: string;
  language?: string;
}

export interface ImageViewer {
  open(image: ImageViewRequest): void;
}

@Injectable({ providedIn: 'root' })
export class WebImageViewerService implements ImageViewer {
  private readonly localization = inject(LocalizationService);
  // Closing on a locale change avoids keeping a stale full-resolution asset open.
  readonly image = linkedSignal<string, ImageViewRequest | null>({
    source: this.localization.language,
    computation: () => null,
  });

  open(image: ImageViewRequest): void {
    this.image.set(image);
  }

  close(): void {
    this.image.set(null);
  }
}

/** Native providers can replace this token in a later phase. The default is web-only. */
export const IMAGE_VIEWER = new InjectionToken<ImageViewer>('ImageViewer', {
  providedIn: 'root',
  factory: () => inject(WebImageViewerService),
});
