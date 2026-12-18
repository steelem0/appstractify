import type { LocalizedUrl } from './localization.model';

/** Extension handlers receive the resolved scalar target. */
export interface ActionDefinition {
  type: string;
  target: LocalizedUrl;
}

export interface NavigateAction extends ActionDefinition {
  type: 'navigate';
  target: string;
}

export interface ExternalAction extends ActionDefinition {
  type: 'external';
  target: LocalizedUrl;
}

export type Action = NavigateAction | ExternalAction;
export type ActionDestination = { href: string; external: boolean; language?: string } | { error: string };
