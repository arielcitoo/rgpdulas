import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InhabilitacionComponent } from './inhabilitacion.component';
import { inhabilitacionRoutes } from './inhabilitacion.routing';
import { RouterModule } from '@angular/router';
import { HelpersToolsModule, LayoutsMainModule } from '@pgr-cns/shared/components';
import { ReactiveFormsModule } from '@angular/forms';
import { InhabilitacionListComponent } from './inhabilitacion-list/inhabilitacion-list.component';
import { InhabilitacionFormComponent } from './inhabilitacion-form/inhabilitacion-form.component';



@NgModule({
  declarations: [
    InhabilitacionComponent,
    InhabilitacionListComponent,
    InhabilitacionFormComponent
  ],
  imports: [
    RouterModule.forChild(inhabilitacionRoutes),
    CommonModule,
    LayoutsMainModule,
    ReactiveFormsModule,
    HelpersToolsModule,
  ]
})
export class InhabilitacionModule { }
