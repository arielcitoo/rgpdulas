import { Route } from '@angular/router';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AccesGuard, ManagerResolver } from '@pgr-cns/shared/components';
import { InhabilitacionComponent } from './inhabilitacion.component';

export const inhabilitacionRoutes: Route[] = [
  {
    path: '',
    component: InhabilitacionComponent,
    resolve: { manager: ManagerResolver }
    , canActivate: [AccesGuard]
  },
];
