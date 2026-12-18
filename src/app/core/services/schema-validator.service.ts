import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import Ajv from 'ajv';
import type { AnySchema, ErrorObject, ValidateFunction } from 'ajv';
import { firstValueFrom, timeout } from 'rxjs';

import appSchema from '../../../assets/content/schemas/app.schema.json';
import componentSchemas from '../../../assets/content/schemas/components.schema.json';
import localizationSchema from '../../../assets/content/schemas/localization.schema.json';
import sectionSchema from '../../../assets/content/schemas/section.schema.json';
import type { ApplicationConfig, ContentIssue } from '../models/application.model';
import type { LocalizationPolicy } from '../models/localization.model';
import type { SectionDefinition } from '../models/section.model';
import { contentImagePath, externalUrl } from '../utilities/content-paths';
import { inspectLocalizedContent } from '../utilities/localized-content';
import type { AssetReference } from '../utilities/localized-content';

import { ContentIssuesService } from './content-issues.service';
import { LocalizationService } from './localization.service';

@Injectable({ providedIn: 'root' })
export class SchemaValidatorService {
  private readonly issues = inject(ContentIssuesService);
  private readonly http = inject(HttpClient);
  private readonly localization = inject(LocalizationService);
  private readonly assets: AssetReference[] = [];
  private readonly ajv = new Ajv({ allErrors: true, strict: true, ownProperties: true })
    .addFormat('external-url', (value: string) => externalUrl(value) !== undefined)
    .addSchema(localizationSchema)
    .addSchema(componentSchemas);
  readonly application = this.ajv.compile<ApplicationConfig>(appSchema);
  readonly section = this.ajv.compile<SectionDefinition>(sectionSchema);

  compile<T>(schema: AnySchema): ValidateFunction<T> {
    return this.ajv.compile<T>(schema);
  }

  validate<T>(
    validator: ValidateFunction<T>,
    value: unknown,
    source: string,
    path: string,
    severity: ContentIssue['severity'] = 'error',
  ): value is T {
    if (validator(value)) return true;
    for (const error of validator.errors ?? []) {
      this.issues.report({
        severity,
        code: 'SCHEMA-001',
        source,
        path: this.errorPath(path, error),
        message:
          error.keyword === 'required' && error.params['missingProperty'] === 'alt'
            ? 'An informative image requires alternative text.'
            : (error.message ?? 'Invalid content definition.'),
        suggestion:
          error.keyword === 'required'
            ? `Provide the required ${String(error.params['missingProperty'])} property.`
            : 'Check the property against the content schema.',
      });
    }
    return false;
  }

  beginContentValidation(): void {
    this.assets.length = 0;
  }

  checkLocalizations(
    value: unknown,
    source: string,
    policy: LocalizationPolicy = {
      languages: this.localization.languages(),
      defaultLanguage: this.localization.defaultLanguage(),
    },
    path = '',
  ): boolean {
    const inspection = inspectLocalizedContent(value, policy, source);
    const location = (child: string): string => (path ? (child ? `${path}.${child}` : path) : child);
    inspection.issues.forEach((issue) => this.issues.report({ ...issue, path: location(issue.path) }));
    this.assets.push(...inspection.assets.map((asset) => ({ ...asset, path: location(asset.path) })));
    // Incomplete image bundles can still render a coherent fallback variant.
    return !inspection.issues.some((issue) => issue.severity === 'error' && issue.code !== 'I18N-003');
  }

  async checkAssets(): Promise<void> {
    const requests = new Map<string, Promise<'missing' | 'unverified' | undefined>>();
    for (const reference of this.assets) {
      if (requests.has(reference.asset)) continue;
      const url = contentImagePath(reference.asset);
      if (!url) continue;
      requests.set(
        reference.asset,
        firstValueFrom(this.http.head(url, { observe: 'response', responseType: 'text' }).pipe(timeout(10_000)))
          .then((response) =>
            response.headers.get('content-type')?.toLowerCase().includes('text/html')
              ? ('missing' as const)
              : undefined,
          )
          .catch((error: unknown) =>
            error instanceof HttpErrorResponse && error.status === 404 ? ('missing' as const) : ('unverified' as const),
          ),
      );
    }
    await Promise.all(
      this.assets.map(async (reference) => {
        const problem = await requests.get(reference.asset);
        if (problem)
          this.issues.report({
            severity: problem === 'missing' ? 'error' : 'warning',
            code: problem === 'missing' ? 'ASSET-001' : 'ASSET-CHECK',
            source: reference.source,
            path: reference.path,
            message:
              problem === 'missing'
                ? `Image asset does not exist: ${reference.asset}.`
                : `Image asset could not be verified: ${reference.asset}. Check the host's HEAD support and network.`,
          });
      }),
    );
  }

  private errorPath(path: string, error: ErrorObject): string {
    const segments = error.instancePath
      .split('/')
      .slice(1)
      .map((segment) => segment.replace(/~1/g, '/').replace(/~0/g, '~'));
    const property: unknown = error.params['missingProperty'] ?? error.params['additionalProperty'];
    if (typeof property === 'string') segments.push(property);
    return segments.reduce(
      (current, segment) =>
        /^\d+$/.test(segment) ? `${current}[${segment}]` : current ? `${current}.${segment}` : segment,
      path,
    );
  }
}
