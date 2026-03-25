import { Route } from '@angular/router';
import { ConsultorioDetailComponent } from './consultorio-detail.component';

export const consultorioDetailRoutes: Route[] = [
  {
    path: 'consultorio-detail/:id',
    component: ConsultorioDetailComponent,
    children: [
      // { path: 'horas-list', component: HorasListComponent }
    ],
  },
];
