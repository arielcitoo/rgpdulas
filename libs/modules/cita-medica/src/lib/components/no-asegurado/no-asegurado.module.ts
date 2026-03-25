import { NgModule } from '@angular/core';
import { NoAseguradoComponent } from './no-asegurado.component';
import { NoAseguradoListComponent } from './no-asegurado-list/no-asegurado-list.component';
import { NoAseguradoFormComponent } from './no-asegurado-form/no-asegurado-form.component';
import { RouterModule } from '@angular/router';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { SharedComponentsModule } from '@pgr-cns/shared/components';
import { noAseguradoRoutes } from './no-asegurado.routing';



@NgModule({
  declarations: [
    NoAseguradoComponent,
    NoAseguradoListComponent,
    NoAseguradoFormComponent
  ],
  imports: [
    RouterModule.forChild(noAseguradoRoutes),
    SharedComponentsModule
  ]
})
export class NoAseguradoModule { }
