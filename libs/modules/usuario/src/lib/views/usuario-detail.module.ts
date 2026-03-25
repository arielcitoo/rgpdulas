import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { UsuarioDetailComponent } from './usuario-detail/usuario-detail.component';
import { UsuarioDetailRoutingModule } from './usuario-detail-routing.module';

import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';
import { ButtonModule } from 'primeng/button';
import { PanelModule } from 'primeng/panel';
import { TabViewModule } from 'primeng/tabview';
import { TableModule } from 'primeng/table';
import { LayoutsMainModule } from 'libs/shared/components/src/lib/layouts-main.module';
import { DropdownModule } from 'primeng/dropdown';
import { TarjetaAsistenciaComponent } from './tarjeta-asistencia/tarjeta-asistencia.component';
import { DatosEmpleoComponent } from './datos-empleo/datos-empleo.component';
import { TagModule } from 'primeng/tag';
import {DialogModule} from 'primeng/dialog';

@NgModule({
  imports: [
    LayoutsMainModule,
    CommonModule,
    UsuarioDetailRoutingModule,
    ReactiveFormsModule,
    CardModule,
    DividerModule,
    ButtonModule,
    PanelModule,
    TabViewModule,
    TableModule,
    DropdownModule,
    TagModule,
    DialogModule
  ],
  declarations: [
    UsuarioDetailComponent,
    TarjetaAsistenciaComponent,
    DatosEmpleoComponent,
  ],
})
export class UsuarioDetailModule {}
