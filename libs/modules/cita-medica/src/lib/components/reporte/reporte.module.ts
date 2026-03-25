import { NgModule } from '@angular/core';
import { ReporteComponent } from './reporte.component';
import { reporteRoutes } from './reporte.routing';
import { RouterModule } from '@angular/router';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { SharedComponentsModule } from '@pgr-cns/shared/components';
import { SeguimientoMedicoComponent } from './seguimiento-medico/seguimiento-medico.component';
import { DeleteReservasComponent } from './delete-reservas/delete-reservas.component';



@NgModule({
  declarations: [
    ReporteComponent,
    SeguimientoMedicoComponent,
    DeleteReservasComponent
  ],
  imports: [
    RouterModule.forChild(reporteRoutes),
    SharedComponentsModule
  ]
})
export class ReporteModule { }
