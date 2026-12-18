import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonApp } from '@ionic/angular';

import { ApplicationShellComponent } from './engine/application-shell/application-shell.component';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonApp, ApplicationShellComponent],
  template: '<ion-app><app-application-shell /></ion-app>',
})
export class AppComponent {}
