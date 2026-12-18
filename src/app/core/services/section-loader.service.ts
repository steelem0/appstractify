import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';

import type { RenderNode } from '../models/component.model';
import type { SectionNode } from '../models/section.model';
import { sectionFile, sectionPath, titleFromSlug, isSectionSlug } from '../utilities/content-paths';
import { isRecord } from '../utilities/records';

import { ComponentRegistryService } from './component-registry.service';
import { ContentIssuesService } from './content-issues.service';
import { SchemaValidatorService } from './schema-validator.service';

@Injectable({ providedIn: 'root' })
export class SectionLoaderService {
  private readonly http = inject(HttpClient);
  private readonly schemas = inject(SchemaValidatorService);
  private readonly registry = inject(ComponentRegistryService);
  private readonly issues = inject(ContentIssuesService);
  private readonly roots = signal<readonly SectionNode[]>([]);
  private readonly paths = new Map<string, SectionNode>();
  readonly tree = this.roots.asReadonly();

  async load(slugs: readonly string[]): Promise<readonly SectionNode[]> {
    this.paths.clear();
    const tree = await this.loadSiblings(slugs, '');
    this.roots.set(tree);
    return tree;
  }

  find(path: string): SectionNode | undefined {
    return this.paths.get(path);
  }

  private async loadSiblings(slugs: readonly string[], parent: string): Promise<readonly SectionNode[]> {
    const seen = new Set<string>();
    const valid = slugs.filter((slug, index) => {
      const source = parent ? sectionFile(parent) : 'assets/content/app.json';
      if (!isSectionSlug(slug) || seen.has(slug)) {
        this.issues.report({
          severity: 'error',
          code: seen.has(slug) ? 'SECTION-DUPLICATE' : 'SECTION-SLUG',
          source,
          path: `sections[${index}]`,
          message: `Invalid or duplicate section reference "${slug}".`,
          suggestion: 'Use unique lowercase slugs without file extensions or separators.',
        });
        return false;
      }
      seen.add(slug);
      return true;
    });
    // Promise.all preserves author order despite different response times.
    return Promise.all(valid.map((slug) => this.loadSection(slug, parent)));
  }

  private async loadSection(slug: string, parent: string): Promise<SectionNode> {
    const path = sectionPath(slug, parent);
    const source = sectionFile(path);
    const base: SectionNode = { slug, path, source, title: titleFromSlug(slug), components: [], sections: [] };
    let section: SectionNode;
    try {
      const value: unknown = await firstValueFrom(this.http.get<unknown>(source).pipe(timeout(10_000)));
      this.schemas.checkLocalizations(value, source);
      if (!this.schemas.validate(this.schemas.section, value, source, '')) {
        section = { ...base, error: 'Invalid section definition. See content diagnostics.' };
      } else {
        const components = this.registry.parseComponents(value.components ?? [], source, 'components', path);
        const sections = await this.loadSiblings(value.sections ?? [], path);
        section = {
          ...base,
          title: value.title ?? base.title,
          icon: value.icon,
          description: value.description,
          image: value.image,
          components,
          sections,
        };
        this.checkHeadings(section);
      }
    } catch (error: unknown) {
      const message =
        error instanceof HttpErrorResponse && error.status === 404
          ? 'Section file was not found.'
          : 'Section file could not be read as valid JSON.';
      this.issues.report({
        severity: 'error',
        code: 'SECTION-LOAD',
        source,
        path,
        message,
        suggestion: 'Check the filename, JSON syntax, and content directory.',
      });
      section = { ...base, error: message };
    }
    this.paths.set(path, section);
    return section;
  }

  private checkHeadings(section: SectionNode): void {
    const levels: number[] = [];
    const walk = (nodes: readonly RenderNode[]): void => {
      for (const node of nodes) {
        if (node.definition?.type === 'heading' && isRecord(node.definition)) {
          const level: unknown = node.definition['level'];
          levels.push(typeof level === 'number' ? level : 2);
        }
        walk(node.children);
      }
    };
    walk(section.components);
    if (!hasPageHeading(section.components)) levels.unshift(1);
    let previous = 0;
    let pageHeadings = 0;
    for (const level of levels) {
      if (level === 1) pageHeadings++;
      if (level > previous + 1 || pageHeadings > 1) {
        this.issues.report({
          severity: 'warning',
          code: 'A11Y-HEADING',
          source: section.source,
          path: 'components',
          message: 'Heading ranks skip a level or contain multiple page headings.',
          suggestion:
            'Use one level-1 heading and increase ranks one level at a time. Card titles are visual labels, not implicit headings.',
        });
        break;
      }
      previous = level;
    }
  }
}

export function hasPageHeading(nodes: readonly RenderNode[]): boolean {
  return nodes.some(
    (node) => node.definition?.type === 'heading' && isRecord(node.definition) && node.definition['level'] === 1,
  );
}
