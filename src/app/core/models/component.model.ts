import type { Action } from './action.model';
import type { LocalizedText, LocalizedAsset } from './localization.model';
import type { Sentence } from './text-formatting.model';

/** Extensions implement this contract and supply their own registered schema and view. */
export interface ContentComponent {
  type: string;
  id?: string;
  ariaLabel?: LocalizedText;
  children?: readonly unknown[];
}

export interface HeadingDefinition extends ContentComponent {
  type: 'heading';
  text: LocalizedText;
  level?: 1 | 2 | 3 | 4 | 5 | 6;
}

export type ParagraphDefinition = ContentComponent & { type: 'paragraph' } & (
    { text: LocalizedText; sentences?: never } | { text?: never; sentences: readonly Sentence[] }
  );

export interface CardDefinition extends ContentComponent {
  type: 'card';
  title?: LocalizedText;
  children?: readonly ComponentDefinition[];
}

export interface ContainerDefinition extends ContentComponent {
  type: 'container';
  children?: readonly ComponentDefinition[];
}

export interface ButtonDefinition extends ContentComponent {
  type: 'button';
  color?: 'primary' | 'secondary' | 'tertiary' | 'success' | 'warning' | 'danger' | 'light' | 'medium' | 'dark';
  fill?: 'clear' | 'outline' | 'solid';
  size?: 'small' | 'default' | 'large';
  expand?: 'block' | 'full';
  shape?: 'round';
  icon?: string;
  iconPosition?: 'start' | 'end';
  disabled?: boolean;
  text: LocalizedText;
  action: Action;
}

export interface LinkDefinition extends ContentComponent {
  type: 'link';
  text: LocalizedText;
  action: Action;
}

export type ImageDefinition = ContentComponent & {
  type: 'image';
  src: LocalizedAsset;
  fullSrc?: LocalizedAsset;
  caption?: LocalizedText;
} & (
    | { decorative: true; alt?: ''; zoom?: false; fullSrc?: never }
    | { decorative?: false; alt: LocalizedText; zoom?: boolean }
  );

export interface DividerDefinition extends ContentComponent {
  type: 'divider';
}

export interface SectionMenuDefinition extends ContentComponent {
  type: 'section-menu';
  source?: 'root' | 'children';
  layout?: 'cards' | 'grid' | 'list';
  showIcons?: boolean;
  showDescriptions?: boolean;
}

export type ComponentDefinition =
  | HeadingDefinition
  | ParagraphDefinition
  | CardDefinition
  | ContainerDefinition
  | ButtonDefinition
  | LinkDefinition
  | ImageDefinition
  | DividerDefinition
  | SectionMenuDefinition;

export interface ComponentNode<T extends ContentComponent = ContentComponent> {
  key: string;
  source: string;
  path: string;
  sectionPath?: string;
  definition: T;
  children: readonly RenderNode[];
}

export interface InvalidComponentNode {
  key: string;
  source: string;
  path: string;
  sectionPath?: string;
  definition: null;
  children: readonly RenderNode[];
  message: string;
}

export type RenderNode = ComponentNode | InvalidComponentNode;
