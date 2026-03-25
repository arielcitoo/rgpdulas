import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { CitaMedicaComponent } from './cita-medica.component';
import { citaMedicaRoutes } from './cita-medica.routing';
import { HorarioModule } from './components/horario/horario.module';
import { ConsultorioModule } from './components/consultorio/consultorio.module';
import { ReservaModule } from './components/reserva/reserva.module';
import { AtencionReservaModule } from './components/atencion-reserva/atencion-reserva.module';
import { ReporteModule } from './components/reporte/reporte.module';
import { BusquedaAtencionModule } from './components/busqueda-atencion/busqueda-atencion.module';
import { PanelModule } from './components/panel/panel.module';
import { KardexModule } from './components/kardex/kardex.module';
import { NoAseguradoModule } from './components/no-asegurado/no-asegurado.module';
import { HorarioEnLineaModule } from './components/horario-en-linea/horario-en-linea.module';


@NgModule({
  declarations: [CitaMedicaComponent],
  imports: [
    RouterModule.forChild(citaMedicaRoutes),
    HorarioModule,
    HorarioEnLineaModule,
    ConsultorioModule,
    ReservaModule,
    AtencionReservaModule,
    ReporteModule,
    BusquedaAtencionModule,
    PanelModule,
    NoAseguradoModule,
    KardexModule
  ],
  providers: [MessageService, ConfirmationService],
})
export class CitaMedicaModule { }
