import { NgModule } from '@angular/core';
import { InhabilitacionComponent } from './inhabilitacion.component';
import { inhabilitacionRoutes } from './inhabilitacion.routing';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { SharedComponentsModule } from '@pgr-cns/shared/components';
import { RouterModule } from '@angular/router';
import { InhabilitacionFormComponent } from './inhabilitacion-form/inhabilitacion-form.component';



@NgModule({
  declarations: [
    InhabilitacionComponent,
    InhabilitacionFormComponent
  ],
  imports: [
    RouterModule.forChild(inhabilitacionRoutes),
    SharedComponentsModule,
  ]
})
export class InhabilitacionModule { }
