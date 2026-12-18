import type { Routes } from '@angular/router';

import type { SectionNode } from './core/models/section.model';
import { SectionRendererComponent } from './engine/section-renderer/section-renderer.component';

export const routes: Routes = [{ path: '**', component: SectionRendererComponent }];

export function createSectionRoutes(sections: readonly SectionNode[]): Routes {
  const result: Routes = [];
  if (sections[0]) result.push({ path: '', pathMatch: 'full', redirectTo: sections[0].path.slice(1) });
  const visit = (nodes: readonly SectionNode[]): void => {
    for (const section of nodes) {
      result.push({
        path: section.path.slice(1),
        pathMatch: 'full',
        component: SectionRendererComponent,
        data: { sectionPath: section.path },
      });
      visit(section.sections);
    }
  };
  visit(sections);
  return [...result, ...routes];
}
