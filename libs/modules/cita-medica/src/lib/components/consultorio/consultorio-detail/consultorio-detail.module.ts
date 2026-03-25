import { NgModule } from '@angular/core';
import { ConsultorioDetailComponent } from './consultorio-detail.component';
import { RouterModule } from '@angular/router';
import { consultorioDetailRoutes } from './consultorio-detail.routing';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { SharedComponentsModule } from '@pgr-cns/shared/components';
import { ConsultorioHorarioListComponent } from './consultorio-horario-list/consultorio-horario-list.component';
import { ConsultorioHorarioFormComponent } from './consultorio-horario-form/consultorio-horario-form.component';
import { PlataformaHorarioFormComponent } from './plataforma-horario-form/plataforma-horario-form.component';
import { PlataformaHorarioListComponent } from './plataforma-horario-list/plataforma-horario-list.component';
import { InhabilitacionFormComponent } from './inhabilitacion-form/inhabilitacion-form.component';
import { InhabilitacionListComponent } from './inhabilitacion-list/inhabilitacion-list.component';
import { MigracionReservasFormComponent } from './migracion-reservas-form/migracion-reservas-form.component';

@NgModule({
  declarations: [
    ConsultorioDetailComponent,
    ConsultorioHorarioListComponent,
    ConsultorioHorarioFormComponent,
    PlataformaHorarioFormComponent,
    PlataformaHorarioListComponent,
    InhabilitacionFormComponent,
    InhabilitacionListComponent,
    MigracionReservasFormComponent,
  ],
  imports: [
    RouterModule.forChild(consultorioDetailRoutes),
    SharedComponentsModule
  ],
})
export class ConsultorioDetailModule { }
