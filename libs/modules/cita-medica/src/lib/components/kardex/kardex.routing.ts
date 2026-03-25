import { Route } from '@angular/router';
import { ManagerResolver } from '@pgr-cns/shared/components';
import { KardexComponent } from './kardex.component';

export const kardexRoutes: Route[] = [
  {
    path: '',
    component: KardexComponent,
    resolve: { manager: ManagerResolver },
    children: [

    ],
  },
];
