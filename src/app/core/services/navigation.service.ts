import { Injectable, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map, startWith } from 'rxjs';

import { isSectionPath } from '../utilities/content-paths';

import { SectionLoaderService } from './section-loader.service';

@Injectable({ providedIn: 'root' })
export class NavigationService {
  private readonly router = inject(Router);
  private readonly sections = inject(SectionLoaderService);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );
  readonly path = computed(() => this.url().split(/[?#]/)[0]);
  readonly current = computed(() => {
    this.sections.tree();
    return this.sections.find(this.path());
  });

  readonly backTarget = computed(() => {
    const path = this.path();
    const first = this.sections.tree()[0]?.path;
    if (!first || path === first) return undefined;
    const parent = path.slice(0, path.lastIndexOf('/'));
    return this.sections.find(parent) ? parent : first;
  });

  resolve(target: string): string | undefined {
    return isSectionPath(target) && this.sections.find(target) ? target : undefined;
  }

  navigate(target: string): Promise<boolean> {
    const resolved = this.resolve(target);
    return resolved ? this.router.navigateByUrl(resolved) : Promise.resolve(false);
  }
}
