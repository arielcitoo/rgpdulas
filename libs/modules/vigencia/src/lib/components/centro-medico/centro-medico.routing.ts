import { Route } from '@angular/router';
import { AccesGuard, ManagerResolver } from '@pgr-cns/shared/components';
import { CentroMedicoListComponent } from './centro-medico-list/centro-medico-list.component';
import { CentroMedicoComponent } from './centro-medico.component';

export const centroMedicoRoutes: Route[] = [
  {
    path: '',
    component: CentroMedicoComponent,
    children: [
      {
        path: 'centroMedico-list', component: CentroMedicoListComponent,
        resolve: { manager: ManagerResolver }
        , canActivate: [AccesGuard]
      }
    ],
  },
];
