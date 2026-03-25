import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { EmptyRouteComponent } from './empty-route/empty-route.component';
import { DatosEmpleoComponent } from './views/datos-empleo/datos-empleo.component';
import { TarjetaAsistenciaComponent } from './views/tarjeta-asistencia/tarjeta-asistencia.component';
import { UsuarioDetailModule } from './views/usuario-detail.module';
import { UsuarioDetailComponent } from './views/usuario-detail/usuario-detail.component';

const routes: Routes = [
  // tslint:disable-next-line: max-line-length
  // { path: '',
  // loadChildren: () => import('./views/usuario-detail.module')
  // .then(m => m.UsuarioDetailModule) },
  {
    path: 'perfil',
    component: UsuarioDetailComponent,
    children: [
     // { path: '', redirectTo: 'empleo', pathMatch: 'full' },
      { path: 'empleo/:id', component: DatosEmpleoComponent },
      { path: 'tarjeta/:id/:ci', component: TarjetaAsistenciaComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
