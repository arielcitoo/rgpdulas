import { NgModule } from '@angular/core';
import { ConsultorioComponent } from './consultorio.component';
import { RouterModule } from '@angular/router';
import { consultorioRoutes } from './consultorio.routing';
import { ConsultorioListComponent } from './consultorio-list/consultorio-list.component';
import { ConsultorioFormComponent } from './consultorio-form/consultorio-form.component';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { SharedComponentsModule } from '@pgr-cns/shared/components';

@NgModule({
  declarations: [ConsultorioComponent, ConsultorioListComponent, ConsultorioFormComponent],
  imports: [
    RouterModule.forChild(consultorioRoutes),
    SharedComponentsModule,
  ],
})
export class ConsultorioModule { }
