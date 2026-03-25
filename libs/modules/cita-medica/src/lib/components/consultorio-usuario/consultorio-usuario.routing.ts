import { Route } from '@angular/router';
import { AccesGuard, ManagerResolver } from '@pgr-cns/shared/components';
import { ConsultorioUsuarioComponent } from './consultorio-usuario.component';

export const consultorioUsuarioRoutes: Route[] = [
  {
    path: '',
    component: ConsultorioUsuarioComponent,
    resolve: { manager: ManagerResolver }
    , canActivate: [AccesGuard]
  },
];
