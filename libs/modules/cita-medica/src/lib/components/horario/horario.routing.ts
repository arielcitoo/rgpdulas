import { Route } from '@angular/router';
import { AccesGuard, ManagerResolver } from '@pgr-cns/shared/components';
import { HorarioListComponent } from './horario-list/horario-list.component';
import { HorarioComponent } from './horario.component';

export const horarioRoutes: Route[] = [
  {
    path: '',
    component: HorarioComponent,
    children: [
      {
        path: 'horario-list', component: HorarioListComponent,
        resolve: { manager: ManagerResolver }
        , canActivate: [AccesGuard]
      },
      {
        path: 'horario-detail/:id',
        loadChildren: () =>
          import('./horario-detail/horario-detail.module').then(
            (m) => m.HorarioDetailModule
          )
        , canActivate: [AccesGuard]
      },
    ],
  },
];
