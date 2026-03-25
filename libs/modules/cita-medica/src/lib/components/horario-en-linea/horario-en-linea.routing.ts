import { Route } from '@angular/router';
import { AccesGuard, ManagerResolver } from '@pgr-cns/shared/components';
import { HorarioEnLineaComponent } from './horario-en-linea.component';
import { HorarioEnLineaListComponent } from './horario-en-linea-list/horario-en-linea-list.component';

export const horarioEnLineaRoutes: Route[] = [
  {
    path: '',
    component: HorarioEnLineaComponent,
    children: [
      {
        path: 'horario-en-linea-list', component: HorarioEnLineaListComponent,
        resolve: { manager: ManagerResolver }
        , canActivate: [AccesGuard]
      }
    ],
  },
];
