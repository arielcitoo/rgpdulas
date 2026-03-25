import { Route } from '@angular/router';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AccesGuard, ManagerResolver } from '@pgr-cns/shared/components';
import { PanelRehabilitacionComponent } from './panel-rehabilitacion.component';

export const panelRehabilitacionRoutes: Route[] = [
  {
    path: '',
    component: PanelRehabilitacionComponent,
    resolve: { manager: ManagerResolver }
    , canActivate: [AccesGuard]
  },
];
