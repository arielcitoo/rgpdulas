import { Route } from '@angular/router';
import { PanelComponent } from './panel.component';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AccesGuard, ManagerResolver } from '@pgr-cns/shared/components';

export const panelRoutes: Route[] = [
  {
    path: '',
    component: PanelComponent,
    resolve: { manager: ManagerResolver }
    , canActivate: [AccesGuard]
  },
];
