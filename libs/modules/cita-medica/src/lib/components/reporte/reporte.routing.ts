import { Route } from '@angular/router';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AccesGuard, ManagerResolver } from '@pgr-cns/shared/components';
import { ReporteComponent } from './reporte.component';
import { SeguimientoMedicoComponent } from './seguimiento-medico/seguimiento-medico.component';
import { DeleteReservasComponent } from './delete-reservas/delete-reservas.component';

export const reporteRoutes: Route[] = [
  {
    path: '',
    component: ReporteComponent,
    children: [
      {
        path: 'seguimiento', component: SeguimientoMedicoComponent,
        resolve: { manager: ManagerResolver }
        , canActivate: [AccesGuard]
      },
      {
        path: 'delete-reservas', component: DeleteReservasComponent,
        resolve: { manager: ManagerResolver }
        , canActivate: [AccesGuard]
      }
    ],
  },
];
