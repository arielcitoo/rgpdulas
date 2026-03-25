import { NgModule } from '@angular/core';
import { HorarioComponent } from './horario.component';
import { RouterModule } from '@angular/router';
import { horarioRoutes } from './horario.routing';
import { HorarioListComponent } from './horario-list/horario-list.component';
import { HorarioFormComponent } from './horario-form/horario-form.component';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { SharedComponentsModule, } from '@pgr-cns/shared/components';
import { HorarioDetailModule } from './horario-detail/horario-detail.module';

@NgModule({
  declarations: [HorarioComponent, HorarioListComponent, HorarioFormComponent],
  imports: [
    RouterModule.forChild(horarioRoutes),
    HorarioDetailModule,
    SharedComponentsModule
  ],
})
export class HorarioModule { }
