import { Location } from '@angular/common';
import { DestroyRef, Injectable, inject } from '@angular/core';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import type { PluginListenerHandle } from '@capacitor/core';

import { ContentIssuesService } from '../services/content-issues.service';

@Injectable({ providedIn: 'root' })
export class NativeNavigationService {
  private readonly location = inject(Location);
  private readonly issues = inject(ContentIssuesService);
  private readonly destroyRef = inject(DestroyRef);
  private handle?: PluginListenerHandle;

  constructor() {
    this.destroyRef.onDestroy(() => {
      void this.handle?.remove();
    });
  }

  async initialize(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;
    try {
      this.handle = await App.addListener('backButton', ({ canGoBack }) => {
        if (canGoBack) this.location.back();
      });
    } catch {
      this.issues.report({
        severity: 'warning',
        code: 'PLATFORM-BACK',
        source: 'Capacitor',
        path: 'backButton',
        message: 'The native back-button listener could not be registered.',
      });
    }
  }
}
