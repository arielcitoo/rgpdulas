import { NgModule } from '@angular/core';
import { BusquedaAtencionComponent } from './busqueda-atencion.component';
import { busquedaAtencionRoutes } from './busqueda-atencion.routing';
import { RouterModule } from '@angular/router';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { SharedComponentsModule } from '@pgr-cns/shared/components';



@NgModule({
  declarations: [BusquedaAtencionComponent],
  imports: [
    RouterModule.forChild(busquedaAtencionRoutes),
    SharedComponentsModule
  ]
})
export class BusquedaAtencionModule { }
