import { NgModule } from '@angular/core';
import { CentroMedicoComponent } from './centro-medico.component';
import { RouterModule } from '@angular/router';
import { centroMedicoRoutes } from './centro-medico.routing';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { SharedComponentsModule } from '@pgr-cns/shared/components';
import { CentroMedicoListComponent } from './centro-medico-list/centro-medico-list.component';
import { CentroMedicoFormComponent } from './centro-medico-form/centro-medico-form.component';
import { UbicacionFormComponent } from './ubicacion-form/ubicacion-form.component';



@NgModule({
  declarations: [
    CentroMedicoComponent,
    CentroMedicoListComponent,
    CentroMedicoFormComponent,
    UbicacionFormComponent
  ],
  imports: [
    RouterModule.forChild(centroMedicoRoutes),
    SharedComponentsModule,
  ]
})
export class CentroMedicoModule { }
