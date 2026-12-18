import { DOCUMENT } from '@angular/common';
import { InjectionToken, inject } from '@angular/core';

export interface ExternalDestinationOpener {
  open(url: string): void | Promise<void>;
}

export const EXTERNAL_DESTINATION_OPENER = new InjectionToken<ExternalDestinationOpener>('ExternalDestinationOpener', {
  providedIn: 'root',
  factory: () => {
    const document = inject(DOCUMENT);
    return {
      open: (url: string): void => {
        document.defaultView?.open(url, '_blank', 'noopener,noreferrer');
      },
    };
  },
});
