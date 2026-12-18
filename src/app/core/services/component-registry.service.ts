import { Injectable, inject } from '@angular/core';
import type { InputSignal, Type } from '@angular/core';
import type { AnySchema, ValidateFunction } from 'ajv';

import type { ComponentNode, ContentComponent, RenderNode } from '../models/component.model';
import { isRecord } from '../utilities/records';

import { ContentIssuesService } from './content-issues.service';
import { SchemaValidatorService } from './schema-validator.service';

export interface ContentView<T extends ContentComponent> {
  node: InputSignal<ComponentNode<T>>;
}

export interface ComponentRegistration<T extends ContentComponent> {
  type: T['type'];
  component: Type<ContentView<T>>;
  schema: AnySchema;
}

interface RegisteredComponent {
  component: Type<unknown>;
  validate: ValidateFunction<ContentComponent>;
}

@Injectable({ providedIn: 'root' })
export class ComponentRegistryService {
  private readonly schemas = inject(SchemaValidatorService);
  private readonly issues = inject(ContentIssuesService);
  private readonly registrations = new Map<string, RegisteredComponent>();

  register<T extends ContentComponent>(registration: ComponentRegistration<T>): void {
    if (this.registrations.has(registration.type)) {
      throw new Error(`Component type "${registration.type}" is already registered.`);
    }
    this.registrations.set(registration.type, {
      component: registration.component,
      validate: this.schemas.compile<T>(registration.schema),
    });
  }

  resolve(type: string): Type<unknown> | undefined {
    return this.registrations.get(type)?.component;
  }

  parseComponents(
    values: readonly unknown[],
    source: string,
    path = 'components',
    sectionPath?: string,
  ): readonly RenderNode[] {
    const identities = new Set<string>();
    return values.map((value, index) => {
      const location = `${path}[${index}]`;
      const key = isRecord(value) && typeof value['id'] === 'string' ? value['id'] : location;
      const invalid = (message: string): RenderNode => ({
        key: location,
        source,
        sectionPath,
        path: location,
        definition: null,
        children: [],
        message,
      });
      if (identities.has(key)) {
        this.issues.report({
          severity: 'error',
          code: 'COMPONENT-ID',
          source,
          path: `${location}.id`,
          message: `Duplicate component identity "${key}".`,
          suggestion: 'Use a unique id among sibling components.',
        });
        return invalid('Duplicate component identity.');
      }
      identities.add(key);
      const registration =
        isRecord(value) && typeof value['type'] === 'string' ? this.registrations.get(value['type']) : undefined;
      if (!registration) {
        this.issues.report({
          severity: 'error',
          code: 'COMPONENT-TYPE',
          source,
          path: `${location}.type`,
          message: `Unknown or missing component type "${isRecord(value) ? String(value['type']) : ''}".`,
          suggestion: 'Register this component type and its JSON Schema.',
        });
        return invalid('Unknown component type.');
      }
      if (!this.schemas.validate(registration.validate, value, source, location)) {
        return invalid('Invalid component definition.');
      }
      // Check each component separately so invalid child translations preserve valid siblings.
      const ownProperties = Object.fromEntries(Object.entries(value).filter(([name]) => name !== 'children'));
      if (!this.schemas.checkLocalizations(ownProperties, source, undefined, location)) {
        return invalid('Invalid localized content.');
      }
      // Validation of children stays in the registry so custom types can compose freely.
      return {
        key,
        source,
        sectionPath,
        path: location,
        definition: value,
        children: this.parseComponents(value.children ?? [], source, `${location}.children`, sectionPath),
      };
    });
  }
}
