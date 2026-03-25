import { Route } from '@angular/router';
import { AccesGuard, ManagerResolver } from '@pgr-cns/shared/components';
import { BusquedaAtencionComponent } from './busqueda-atencion.component';

export const busquedaAtencionRoutes: Route[] = [
  {
    path: 'busqueda',
    component: BusquedaAtencionComponent,
    resolve: { manager: ManagerResolver }
    , canActivate: [AccesGuard]
  },
];
