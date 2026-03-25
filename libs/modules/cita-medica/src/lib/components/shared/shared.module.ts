import { NgModule } from '@angular/core';
import { NuevaProgramacionFormComponent } from './nueva-programacion-form/nueva-programacion-form.component';
import { SearchAseguradoComponent } from './search-asegurado/search-asegurado.component';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { SharedComponentsModule } from '@pgr-cns/shared/components';
import { DetailAseguradoComponent } from './detail-asegurado/detail-asegurado.component';
import { DetailAseguradoReservaComponent } from './detail-asegurado-reserva/detail-asegurado-reserva.component';
import { ReprogramacionFormComponent } from './reprogramacion-form/reprogramacion-form.component';
import { ReprogramacionPersonalFormComponent } from './reprogramacion-personal-form/reprogramacion-personal-form.component';
import { BusquedaReservasComponent } from './busqueda-reservas/busqueda-reservas.component';
import { ProgramacionRehabilitacionComponent } from './programacion-rehabilitacion/programacion-rehabilitacion.component';
// Ensure the import path and module export are correct
import { PreviewProgramacionRehabilitacionComponent } from './preview-programacion-rehabilitacion/preview-programacion-rehabilitacion.component';
import { DetalleAseguradoComponent } from './detalle-asegurado/detalle-asegurado.component';
import { BusquedaReservasRehabilitacionComponent } from './busqueda-reservas-rehabilitacion/busqueda-reservas-rehabilitacion.component';
import { DetailRehabilitacionComponent } from './detail-rehabilitacion/detail-rehabilitacion.component';
import { ReprogramacionReservasComponent } from './reprogramacion-reservas/reprogramacion-reservas.component';



@NgModule({
  declarations: [
    NuevaProgramacionFormComponent,
    SearchAseguradoComponent,
    DetailAseguradoComponent,
    DetailAseguradoReservaComponent,
    ReprogramacionFormComponent,
    ReprogramacionPersonalFormComponent,
    BusquedaReservasComponent,
    ProgramacionRehabilitacionComponent,
    PreviewProgramacionRehabilitacionComponent,
    DetalleAseguradoComponent,
    BusquedaReservasRehabilitacionComponent,
    DetailRehabilitacionComponent,
    ReprogramacionReservasComponent
  ],
  imports: [
    SharedComponentsModule,

  ],
  exports: [
    NuevaProgramacionFormComponent,
    SearchAseguradoComponent,
    DetailAseguradoComponent,
    DetailAseguradoReservaComponent,
    ReprogramacionFormComponent,
    ReprogramacionPersonalFormComponent,
    BusquedaReservasComponent,
    ProgramacionRehabilitacionComponent,
    PreviewProgramacionRehabilitacionComponent,
    DetalleAseguradoComponent,
    BusquedaReservasRehabilitacionComponent,
    DetailRehabilitacionComponent,
    ReprogramacionReservasComponent
  ]
})
export class SharedCitaMedicaModule { }
