import { NgModule } from '@angular/core';
import { KardexComponent } from './kardex.component';
import { kardexRoutes } from './kardex.routing';
import { RouterModule } from '@angular/router';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { SharedComponentsModule } from '@pgr-cns/shared/components';
import { ListaReservasComponent } from './lista-reservas/lista-reservas.component';
import { PrestamoFormComponent } from './prestamo-form/prestamo-form.component';
import { PrestamoGroupFormComponent } from './prestamo-group-form/prestamo-group-form.component';
import { DevolverGroupFormComponent } from './devolver-group-form/devolver-group-form.component';
import { BusquedaComponent } from './busqueda/busqueda.component';



@NgModule({
  declarations: [
    KardexComponent,
    ListaReservasComponent,
    PrestamoFormComponent,
    PrestamoGroupFormComponent,
    DevolverGroupFormComponent,
    BusquedaComponent
  ],
  imports: [
    RouterModule.forChild(kardexRoutes),
    SharedComponentsModule,
  ]
})
export class KardexModule { }
