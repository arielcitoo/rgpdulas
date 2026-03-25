import { Route } from '@angular/router';
import { VigenciaComponent } from './vigencia.component';

export const vigenciaRoutes: Route[] = [
  {
    path: '',
    component: VigenciaComponent,
    children: [
      {
        path: 'consultorio',
        loadChildren: () =>
          import('./components/consultorio/consultorio.module').then(
            (m) => m.ConsultorioModule
          ),
      },
      {
        path: 'centroMedico',
        loadChildren: () =>
          import('./components/centro-medico/centro-medico.module').then(
            (m) => m.CentroMedicoModule
          ),
      },
      {
        path: 'adscripcion',
        loadChildren: () =>
          import('./components/adscripcion/adscripcion.module').then(
            (m) => m.AdscripcionModule
          ),
      },
      {
        path: 'vigencia-asegurado',
        loadChildren: () =>
          import('./components/vigencia-asegurado/vigencia-asegurado.module').then(
            (m) => m.VigenciaAseguradoModule
          ),
      },
      {
        path: 'inhabilitacion',
        loadChildren: () =>
          import('./components/inhabilitacion/inhabilitacion.module').then(
            (m) => m.InhabilitacionModule
          ),
      },
    ],
  },
];
