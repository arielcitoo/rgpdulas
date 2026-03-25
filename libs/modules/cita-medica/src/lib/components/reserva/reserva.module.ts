import { NgModule } from '@angular/core';
import { ReservaComponent } from './reserva.component';
import { RouterModule } from '@angular/router';
import { reservaRoutes } from './reserva.routing';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { SharedComponentsModule } from '@pgr-cns/shared/components';
import { ReservaListComponent } from './reserva-list/reserva-list.component';
import { ReservaFormComponent } from './reserva-form/reserva-form.component';
import { TraspasoFormComponent } from './traspaso-form/traspaso-form.component';
import { BusquedaAseguradoComponent } from './busqueda-asegurado/busqueda-asegurado.component';
import { PanelModule } from '../panel/panel.module';
import { SharedCitaMedicaModule } from '../shared/shared.module';

@NgModule({
  declarations: [ReservaComponent, ReservaListComponent, ReservaFormComponent, TraspasoFormComponent, BusquedaAseguradoComponent],
  imports: [
    RouterModule.forChild(reservaRoutes),
    SharedComponentsModule,
    SharedCitaMedicaModule,
    PanelModule,
  ],
})
export class ReservaModule { }
