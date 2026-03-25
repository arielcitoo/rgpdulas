import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { SharedComponentsModule } from '@pgr-cns/shared/components';
import { HorarioEnLineaComponent } from './horario-en-linea.component';
import { HorarioEnLineaListComponent } from './horario-en-linea-list/horario-en-linea-list.component';

import { horarioEnLineaRoutes } from './horario-en-linea.routing';
import { AddHoraComponent } from './add-hora/add-hora.component';
import { HorarioEnLineaFormComponent } from './horario-en-linea-form/horario-en-linea-form.component';


@NgModule({
  declarations: [HorarioEnLineaComponent, HorarioEnLineaListComponent, HorarioEnLineaFormComponent],
  imports: [
    RouterModule.forChild(horarioEnLineaRoutes),
    SharedComponentsModule,
    AddHoraComponent
  ],
})
export class HorarioEnLineaModule { }
