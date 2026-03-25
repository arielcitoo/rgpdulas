import { NgModule } from '@angular/core';
import { HorarioDetailComponent } from './horario-detail.component';
import { RouterModule } from '@angular/router';
import { horarioDetailRoutes } from './horario-detail.routing';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { SharedComponentsModule } from '@pgr-cns/shared/components';
import { HorasListComponent } from './horas-list/horas-list.component';
import { HorasByHorarioFormComponent } from './horas-by-horario-form/horas-by-horario-form.component';

@NgModule({
  declarations: [HorarioDetailComponent, HorasListComponent, HorasByHorarioFormComponent],
  imports: [
    RouterModule.forChild(horarioDetailRoutes),
    SharedComponentsModule
  ],
})
export class HorarioDetailModule { }
