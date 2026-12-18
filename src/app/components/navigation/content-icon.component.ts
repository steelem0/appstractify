import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { IonIcon } from '@ionic/angular';
import manifest from 'ionicons/dist/ionicons.json';

const iconNames = new Set(manifest.icons.map((icon) => icon.name));

@Component({
  selector: 'app-content-icon',
  imports: [IonIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ion-icon [src]="src()" aria-hidden="true" />',
  styles: ':host { display: inline-flex; flex: none; } ion-icon { font-size: inherit; }',
})
export class ContentIconComponent {
  readonly name = input<string>();
  protected readonly src = computed(() => {
    const name = this.name();
    return `assets/ionicons/${name && iconNames.has(name) ? name : 'folder-outline'}.svg`;
  });
}
