import { NgModule } from '@angular/core';
import { PanelComponent } from './panel.component';
import { panelRoutes } from './panel.routing';
import { RouterModule } from '@angular/router';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { SharedComponentsModule } from '@pgr-cns/shared/components';
import { BusquedaAseguradoComponent } from './busqueda-asegurado/busqueda-asegurado.component';
import { NoAseguradoComponent } from './no-asegurado/no-asegurado.component';
import { AdscripcionFormComponent } from './adscripcion-form/adscripcion-form.component';
import { PhoneFormComponent } from './phone-form/phone-form.component';
import { SharedCitaMedicaModule } from '../shared/shared.module';
import { AlertaValidacionReservaComponent } from './alerta-validacion-reserva/alerta-validacion-reserva.component';



@NgModule({
  declarations: [
    PanelComponent,
    BusquedaAseguradoComponent,
    NoAseguradoComponent,
    AdscripcionFormComponent,
    PhoneFormComponent,
    AlertaValidacionReservaComponent
  ],
  imports: [
    RouterModule.forChild(panelRoutes),
    SharedComponentsModule,
    SharedCitaMedicaModule
  ],
  exports: [
    PhoneFormComponent,
    AdscripcionFormComponent,
  ],
})
export class PanelModule { }
