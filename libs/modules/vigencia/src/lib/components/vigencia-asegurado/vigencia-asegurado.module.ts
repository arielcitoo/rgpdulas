import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VigenciaAseguradoComponent } from './vigencia-asegurado.component';
import { VigenciaAseguradoListComponent } from './vigencia-asegurado-list/vigencia-asegurado-list.component';
import { DetalleAseguradoComponent } from './detalle-asegurado/detalle-asegurado.component';
import { ReservaVigenciaFormComponent } from './reserva-vigencia-form/reserva-vigencia-form.component';
import { vigenciaAseguradoRoutes } from './vigencia-asegurado.routing';
import { RouterModule } from '@angular/router';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { HelpersToolsModule, LayoutsMainModule } from '@pgr-cns/shared/components';
import { ReactiveFormsModule } from '@angular/forms';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { PanelModule } from '../../../../../cita-medica/src/lib/components/panel/panel.module';


@NgModule({
  declarations: [
    VigenciaAseguradoComponent,
    VigenciaAseguradoListComponent,
    DetalleAseguradoComponent,
    ReservaVigenciaFormComponent,
  ],
  imports: [
    RouterModule.forChild(vigenciaAseguradoRoutes),
    CommonModule,
    LayoutsMainModule,
    ReactiveFormsModule,
    HelpersToolsModule,
    PanelModule
  ]
})
export class VigenciaAseguradoModule { }
