import { provideHttpClient } from '@angular/common/http';
import { inject, provideAppInitializer } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { RouteReuseStrategy, provideRouter } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular';

import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
import { registerComponents } from './app/components/register-components';
import { NativeNavigationService } from './app/core/platform/native-navigation.service';
import { AppConfigService } from './app/core/services/app-config.service';
import { ComponentRegistryService } from './app/core/services/component-registry.service';

bootstrapApplication(AppComponent, {
  providers: [
    provideIonicAngular({ animated: false }),
    provideHttpClient(),
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideRouter(routes),
    provideAppInitializer(() => {
      registerComponents(inject(ComponentRegistryService));
      const config = inject(AppConfigService);
      const native = inject(NativeNavigationService);
      return Promise.all([config.load(), native.initialize()]);
    }),
  ],
}).catch((error: unknown) => console.error('Appstractify failed to bootstrap.', error));
