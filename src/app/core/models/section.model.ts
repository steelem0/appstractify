import type { ComponentDefinition, RenderNode } from './component.model';
import type { LocalizedText, LocalizedAsset } from './localization.model';

export interface SectionDefinition {
  title?: LocalizedText;
  icon?: string;
  description?: LocalizedText;
  image?: LocalizedAsset;
  components?: readonly ComponentDefinition[];
  sections?: readonly string[];
}

export interface SectionNode {
  slug: string;
  path: string;
  source: string;
  title: LocalizedText;
  icon?: string;
  description?: LocalizedText;
  image?: LocalizedAsset;
  components: readonly RenderNode[];
  sections: readonly SectionNode[];
  error?: string;
}
