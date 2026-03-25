import { NgModule } from '@angular/core';
import { PanelRehabilitacionComponent } from './panel-rehabilitacion.component';
import { RouterModule } from '@angular/router';
import { panelRehabilitacionRoutes } from './panel-rehabilitacion.routing';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { SharedComponentsModule } from '@pgr-cns/shared/components';
import { SharedCitaMedicaModule } from '../shared/shared.module';
import { DetailReservaComponent } from './detail-reserva/detail-reserva.component';

@NgModule({
  imports: [
    RouterModule.forChild(panelRehabilitacionRoutes),
    SharedComponentsModule,
    SharedCitaMedicaModule
  ],
  declarations: [
    PanelRehabilitacionComponent,
    DetailReservaComponent,
  ],
  exports: [
    DetailReservaComponent,
  ],
})
export class PanelRehabilitacionModule { }
