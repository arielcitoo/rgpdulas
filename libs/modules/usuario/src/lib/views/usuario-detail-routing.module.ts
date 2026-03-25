import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { DatosEmpleoComponent } from './datos-empleo/datos-empleo.component';
import { TarjetaAsistenciaComponent } from './tarjeta-asistencia/tarjeta-asistencia.component';
import { UsuarioDetailComponent } from './usuario-detail/usuario-detail.component';

const routes: Routes = [
  {
    // path: 'usuario-detailaa',
    // component: UsuarioDetailComponent,
    // children: [
    //   { path: '', redirectTo: 'empleo', pathMatch: 'full' },
    //   {
    //     path: 'empleo',
    //     component: DatosEmpleoComponent,
    //   },
    //   {
    //     path: 'tarjeta',
    //     component: TarjetaAsistenciaComponent,
    //   },
    // ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UsuarioDetailRoutingModule {}
