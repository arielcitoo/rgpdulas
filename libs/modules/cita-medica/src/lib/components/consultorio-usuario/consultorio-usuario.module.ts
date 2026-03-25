import { NgModule } from '@angular/core';
import { ConsultorioUsuarioComponent } from './consultorio-usuario.component';
import { RouterModule } from '@angular/router';
import { consultorioUsuarioRoutes } from './consultorio-usuario.routing';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { SharedComponentsModule } from '@pgr-cns/shared/components';
import { ConsultorioUsuarioFormComponent } from './consultorio-usuario-form/consultorio-usuario-form.component';



@NgModule({
  declarations: [
    ConsultorioUsuarioComponent,
    ConsultorioUsuarioFormComponent,
  ],
  imports: [
    RouterModule.forChild(consultorioUsuarioRoutes),
    SharedComponentsModule,
  ]
})
export class ConsultorioUsuarioModule { }
