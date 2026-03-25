import { Route } from '@angular/router';
import { HorarioDetailComponent } from './horario-detail.component';
import { HorasListComponent } from './horas-list/horas-list.component';

export const horarioDetailRoutes: Route[] = [
  {
    path: 'horario-detail/:id',
    component: HorarioDetailComponent,
    children: [{ path: 'horas-list', component: HorasListComponent }],
  },
];
