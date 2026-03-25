import { Route } from '@angular/router';
import { AccesGuard, ManagerResolver } from '@pgr-cns/shared/components';
import { NoAseguradoComponent } from './no-asegurado.component';
import { NoAseguradoListComponent } from './no-asegurado-list/no-asegurado-list.component';

export const noAseguradoRoutes: Route[] = [
  {
    path: '',
    component: NoAseguradoComponent,
    resolve: { manager: ManagerResolver },
    children: [
      {
        path: 'no-asegurado-list', component: NoAseguradoListComponent,
        resolve: { manager: ManagerResolver }
        , canActivate: [AccesGuard]
      },
    ],
  },
];
