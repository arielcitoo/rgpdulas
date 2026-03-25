import { NgModule } from '@angular/core';
import { AtencionReservaComponent } from './atencion-reserva.component';
import { RouterModule } from '@angular/router';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { SharedComponentsModule } from '@pgr-cns/shared/components';
import { atencionReservaRoutes } from './atencionReserva.routing';
import { AtencionReservaListComponent } from './atencion-reserva-list/atencion-reserva-list.component';
import { AtencionReservaFormComponent } from './atencion-reserva-form/atencion-reserva-form.component';
import { PanelAtencionComponent } from './panel-atencion/panel-atencion.component';
import { ReservasConsultorioComponent } from './reservas-consultorio/reservas-consultorio.component';
import { AseguradoReservasComponent } from './asegurado-reservas/asegurado-reservas.component';
import { FichaAdicionalFormComponent } from './ficha-adicional-form/ficha-adicional-form.component';
import { ReconsultaFormComponent } from './reconsulta-form/reconsulta-form.component';
import { SharedCitaMedicaModule } from '../shared/shared.module';
import { PanelRehabilitacionModule } from '../panel-rehabilitacion/panel-rehabilitacion.module';

@NgModule({
  declarations: [AtencionReservaComponent, AtencionReservaListComponent, AtencionReservaFormComponent, PanelAtencionComponent, ReservasConsultorioComponent, AseguradoReservasComponent, FichaAdicionalFormComponent, ReconsultaFormComponent],
  imports: [
    RouterModule.forChild(atencionReservaRoutes),
    SharedComponentsModule,
    SharedCitaMedicaModule,
    PanelRehabilitacionModule
  ],
})
export class AtencionReservaModule { }
