import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdscripcionComponent } from './adscripcion.component';
import { adscripcionRoutes } from './adscripcion.routing';
import { RouterModule } from '@angular/router';
import { HelpersToolsModule, LayoutsMainModule } from '@pgr-cns/shared/components';
import { ReactiveFormsModule } from '@angular/forms';
import { AseguradoListComponent } from './asegurado-list/asegurado-list.component';
import { AseguradoDetailComponent } from './asegurado-detail/asegurado-detail.component';
import { AseguradoConsultorioFormComponent } from './asegurado-consultorio-form/asegurado-consultorio-form.component';
import { AseguradoReferenciasFormComponent } from './asegurado-referencias-form/asegurado-referencias-form.component';
import { ValidacionAdscripcionListComponent } from './validacion-adscripcion-list/validacion-adscripcion-list.component';
import { ValidacionAdscripcionFormComponent } from './validacion-adscripcion-form/validacion-adscripcion-form.component';
import { HistorialListComponent } from './historial-list/historial-list.component';



@NgModule({
  declarations: [
    AdscripcionComponent,
    AseguradoListComponent,
    AseguradoDetailComponent,
    AseguradoConsultorioFormComponent,
    AseguradoReferenciasFormComponent,
    ValidacionAdscripcionListComponent,
    ValidacionAdscripcionFormComponent,
    HistorialListComponent
  ],
  imports: [
    RouterModule.forChild(adscripcionRoutes),
    CommonModule,
    LayoutsMainModule,
    ReactiveFormsModule,
    HelpersToolsModule,
  ]
})
export class AdscripcionModule { }
