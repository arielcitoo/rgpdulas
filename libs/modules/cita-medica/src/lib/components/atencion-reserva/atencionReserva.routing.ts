import { Route } from '@angular/router';
import { AtencionReservaListComponent } from './atencion-reserva-list/atencion-reserva-list.component';
import { AtencionReservaComponent } from './atencion-reserva.component';
import { PanelAtencionComponent } from './panel-atencion/panel-atencion.component';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { ManagerResolver, AccesGuard } from '@pgr-cns/shared/components';

export const atencionReservaRoutes: Route[] = [
  {
    path: '',
    component: AtencionReservaComponent,
    children: [
      {
        path: 'atencion-reserva-list',
        component: AtencionReservaListComponent,
        resolve: { manager: ManagerResolver }
        , canActivate: [AccesGuard]
      },
      {
        path: 'panel-atencion',
        component: PanelAtencionComponent,
        resolve: { manager: ManagerResolver }
        , canActivate: [AccesGuard]
      },
    ],
  },
];
