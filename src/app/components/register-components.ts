import type { ComponentRegistryService } from '../core/services/component-registry.service';

import { CardComponent } from './layout/card.component';
import { ContainerComponent } from './layout/container.component';
import { DividerComponent } from './layout/divider.component';
import { ImageComponent } from './media/image.component';
import { ButtonComponent } from './navigation/button.component';
import { LinkComponent } from './navigation/link.component';
import { SectionMenuComponent } from './navigation/section-menu.component';
import { HeadingComponent } from './typography/heading.component';
import { ParagraphComponent } from './typography/paragraph.component';

const schema = (type: string): { $ref: string } => ({ $ref: `urn:appstractify:components#/definitions/${type}` });

export function registerComponents(registry: ComponentRegistryService): void {
  registry.register({ type: 'heading', component: HeadingComponent, schema: schema('heading') });
  registry.register({ type: 'paragraph', component: ParagraphComponent, schema: schema('paragraph') });
  registry.register({ type: 'card', component: CardComponent, schema: schema('card') });
  registry.register({ type: 'container', component: ContainerComponent, schema: schema('container') });
  registry.register({ type: 'divider', component: DividerComponent, schema: schema('divider') });
  registry.register({ type: 'button', component: ButtonComponent, schema: schema('button') });
  registry.register({ type: 'link', component: LinkComponent, schema: schema('link') });
  registry.register({ type: 'section-menu', component: SectionMenuComponent, schema: schema('section-menu') });
  registry.register({ type: 'image', component: ImageComponent, schema: schema('image') });
}
