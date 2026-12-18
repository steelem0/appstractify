import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom, timeout } from 'rxjs';

import { createSectionRoutes } from '../../app.routes';
import type { ApplicationConfig } from '../models/application.model';

import { ContentIssuesService } from './content-issues.service';
import { LocalizationService } from './localization.service';
import { SchemaValidatorService } from './schema-validator.service';
import { SectionLoaderService } from './section-loader.service';

@Injectable({ providedIn: 'root' })
export class AppConfigService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly schemas = inject(SchemaValidatorService);
  private readonly sections = inject(SectionLoaderService);
  private readonly localization = inject(LocalizationService);
  private readonly issues = inject(ContentIssuesService);
  private readonly configuration = signal<ApplicationConfig | null>(null);
  private readonly loadingState = signal<'loading' | 'ready' | 'error'>('loading');
  readonly config = this.configuration.asReadonly();
  readonly state = this.loadingState.asReadonly();

  async load(): Promise<void> {
    const source = 'assets/content/app.json';
    try {
      const value: unknown = await firstValueFrom(this.http.get<unknown>(source).pipe(timeout(10_000)));
      this.schemas.beginContentValidation();
      if (!this.schemas.validate(this.schemas.application, value, source, '', 'fatal')) {
        this.loadingState.set('error');
        return;
      }
      if (!value.languages.includes(value.defaultLanguage)) {
        this.issues.report({
          severity: 'fatal',
          code: 'CONFIG-LANGUAGE',
          source,
          path: 'defaultLanguage',
          message: 'The default language must be present in languages.',
        });
        this.loadingState.set('error');
        return;
      }
      this.localization.configure(value.languages, value.defaultLanguage, value.ui);
      this.schemas.checkLocalizations(value, source, value);
      const tree = await this.sections.load(value.sections);
      if (!tree.length) throw new Error('No valid root section references were configured.');
      await this.schemas.checkAssets();
      this.router.resetConfig(createSectionRoutes(tree));
      this.configuration.set(value);
      this.loadingState.set('ready');
    } catch (error: unknown) {
      this.issues.report({
        severity: 'fatal',
        code: 'CONFIG-LOAD',
        source,
        path: '',
        message:
          error instanceof Error
            ? `Application could not be initialized: ${error.message}`
            : 'Application configuration is missing, unreadable, or invalid JSON.',
        suggestion: 'Check assets/content/app.json and the content diagnostics.',
      });
      this.loadingState.set('error');
    }
  }
}
