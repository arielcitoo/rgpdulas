import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { vigenciaRoutes } from './vigencia.routing';
import { ConfirmationService, MessageService } from 'primeng/api';
import { VigenciaComponent } from './vigencia.component';
import { CentroMedicoModule } from './components/centro-medico/centro-medico.module';
import { AdscripcionModule } from './components/adscripcion/adscripcion.module';
import { VigenciaAseguradoModule } from './components/vigencia-asegurado/vigencia-asegurado.module';
import { InhabilitacionModule } from './components/inhabilitacion/inhabilitacion.module';

@NgModule({
  declarations: [VigenciaComponent],
  imports: [
    RouterModule.forChild(vigenciaRoutes),
    CentroMedicoModule,
    AdscripcionModule,
    VigenciaAseguradoModule,
    InhabilitacionModule,
  ],
  providers: [MessageService, ConfirmationService],
})
export class VigenciaModule { }
