import { NgModule } from '@angular/core';
import { ConsultorioComponent } from './consultorio.component';
import { RouterModule } from '@angular/router';
import { consultorioRoutes } from './consultorio.routing';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { SharedComponentsModule } from '@pgr-cns/shared/components';
import { ConsultorioListComponent } from './consultorio-list/consultorio-list.component';
import { ConsultorioDetailModule } from './consultorio-detail/consultorio-detail.module';
import { CentroHorarioProgramacionFormComponent } from './centro-horario-programacion-form/centro-horario-programacion-form.component';

@NgModule({
  declarations: [ConsultorioComponent, ConsultorioListComponent, CentroHorarioProgramacionFormComponent],
  imports: [
    RouterModule.forChild(consultorioRoutes),
    ConsultorioDetailModule,
    SharedComponentsModule
  ],
})
export class ConsultorioModule { }
