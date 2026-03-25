import { Route } from '@angular/router';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AccesGuard, ManagerResolver } from '@pgr-cns/shared/components';
import { ReservaListComponent } from './reserva-list/reserva-list.component';
import { ReservaComponent } from './reserva.component';

export const reservaRoutes: Route[] = [
  {
    path: '',
    component: ReservaComponent,
    children: [
      {
        path: 'reserva-list', component: ReservaListComponent,
        resolve: { manager: ManagerResolver }
        , canActivate: [AccesGuard]
      }
    ],
  },
];
