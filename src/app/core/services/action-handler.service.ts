import { Injectable, inject } from '@angular/core';

import type { ActionDefinition, ActionDestination } from '../models/action.model';
import { EXTERNAL_DESTINATION_OPENER } from '../platform/external-destination';
import { externalUrl } from '../utilities/content-paths';

import { ContentIssuesService } from './content-issues.service';
import { LocalizationService } from './localization.service';
import { NavigationService } from './navigation.service';

export interface ActionHandler {
  resolve(target: string): ActionDestination;
  execute(destination: { href: string; external: boolean }): void | Promise<unknown>;
}

@Injectable({ providedIn: 'root' })
export class ActionHandlerService {
  private readonly localization = inject(LocalizationService);
  private readonly navigation = inject(NavigationService);
  private readonly external = inject(EXTERNAL_DESTINATION_OPENER);
  private readonly issues = inject(ContentIssuesService);
  private readonly handlers = new Map<string, ActionHandler>();

  constructor() {
    this.register('navigate', {
      resolve: (target) => {
        const href = this.navigation.resolve(target);
        return href ? { href, external: false } : { error: `Unknown internal destination "${target}".` };
      },
      execute: ({ href }) => this.navigation.navigate(href),
    });
    this.register('external', {
      resolve: (target) => {
        const href = externalUrl(target);
        return href
          ? { href, external: true }
          : {
              error:
                'Unsafe or invalid external URL. Only HTTP(S) URLs without credentials or control characters are supported.',
            };
      },
      execute: ({ href }) => this.external.open(href),
    });
  }

  register(type: string, handler: ActionHandler): void {
    if (this.handlers.has(type)) throw new Error(`Action type "${type}" is already registered.`);
    this.handlers.set(type, handler);
  }

  resolve(action: ActionDefinition): ActionDestination {
    if (action.type === 'navigate' && typeof action.target !== 'string')
      return { error: 'Internal destinations must be language-independent routes.' };
    if (
      action.type === 'external' &&
      typeof action.target !== 'string' &&
      Object.values(action.target).some((target) => !externalUrl(target))
    )
      return { error: 'Unsafe or invalid external URL in a language variant.' };
    const target = this.localization.resolve(action.target);
    const destination = this.handlers.get(action.type)?.resolve(target.value ?? '') ?? {
      error: `Unsupported action type "${action.type}".`,
    };
    return 'error' in destination || !destination.external || !target.language
      ? destination
      : { ...destination, language: target.language };
  }

  async execute(action: ActionDefinition, source = 'interaction', path = 'action.target'): Promise<void> {
    const destination = this.resolve(action);
    let message: string;
    if ('error' in destination) {
      message = destination.error;
    } else {
      try {
        await this.handlers.get(action.type)?.execute(destination);
        return;
      } catch {
        // Platform failures may include sensitive URLs in their exception messages.
        message = 'The action could not be completed.';
      }
    }
    this.issues.report({
      severity: 'error',
      code: 'ACTION-001',
      source,
      path,
      message,
    });
  }
}
