import { Route } from '@angular/router';
import { AccesGuard, ManagerResolver } from '@pgr-cns/shared/components';
import { InhabilitacionListComponent } from './inhabilitacion-list/inhabilitacion-list.component';
import { InhabilitacionComponent } from './inhabilitacion.component';

export const inhabilitacionRoutes: Route[] = [
  {
    path: '',
    component: InhabilitacionComponent,
    children: [
      {
        path: 'inhabilitacion-list',
        component: InhabilitacionListComponent,
        resolve: { manager: ManagerResolver }
        , canActivate: [AccesGuard]
      }
    ],
  },
];
