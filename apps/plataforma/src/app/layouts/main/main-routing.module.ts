import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { MainComponent } from './main.component';

const routes: Routes = [
  {
    path: '',
    component: MainComponent,
    children: [
      {
        path: 'usuario',
        loadChildren: () =>
          import('@pgr-cns/modules/usuario').then(
            (m) => m.ModulesUsuarioModule
          ),
      },
      {
        path: 'citaMedica',
        loadChildren: () =>
          import('@pgr-cns/modules/cita-medica').then(
            (m) => m.CitaMedicaModule
          ),
      },
      {
        path: 'vigencia',
        loadChildren: () =>
          import('@pgr-cns/modules/vigencia').then(
            (m) => m.VigenciaModule
          ),
      },
      {
        path: 'release',
        loadChildren: () =>
          // eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
          import('@pgr-cns/shared/components').then(
            (m) => m.MessagesModule
          ),
      }
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MainRoutingModule { }
