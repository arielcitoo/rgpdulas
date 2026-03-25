import { Route } from '@angular/router';
import { AccesGuard, ManagerResolver } from '@pgr-cns/shared/components';
import { ConsultorioListComponent } from './consultorio-list/consultorio-list.component';
import { ConsultorioComponent } from './consultorio.component';

export const consultorioRoutes: Route[] = [
  {
    path: '',
    component: ConsultorioComponent,
    children: [
      {
        path: 'consultorio-list', component: ConsultorioListComponent,
        resolve: { manager: ManagerResolver }
        , canActivate: [AccesGuard]
      }
    ],
  },
];
