import { Route } from '@angular/router';
import { CitaMedicaComponent } from './cita-medica.component';

export const citaMedicaRoutes: Route[] = [
  {
    path: '',
    component: CitaMedicaComponent,
    children: [
      {
        path: 'horario',
        loadChildren: () =>
          import('./components/horario/horario.module').then((m) => m.HorarioModule),
      },
      {
        path: 'horario-en-linea',
        loadChildren: () =>
          import('./components/horario-en-linea/horario-en-linea.module').then((m) => m.HorarioEnLineaModule),
      },
      {
        path: 'consultorio',
        loadChildren: () =>
          import('./components/consultorio/consultorio.module').then((m) => m.ConsultorioModule),
      },
      {
        path: 'reserva',
        loadChildren: () =>
          import('./components/reserva/reserva.module').then((m) => m.ReservaModule),
      },
      {
        path: 'atencion-reserva',
        loadChildren: () =>
          import('./components/atencion-reserva/atencion-reserva.module').then((m) => m.AtencionReservaModule),
      },
      {
        path: 'reporte',
        loadChildren: () =>
          import('./components/reporte/reporte.module').then((m) => m.ReporteModule),
      },
      {
        path: 'atencion',
        loadChildren: () =>
          import('./components/busqueda-atencion/busqueda-atencion.module').then((m) => m.BusquedaAtencionModule),
      },
      {
        path: 'panel-reserva',
        loadChildren: () =>
          import('./components/panel/panel.module').then((m) => m.PanelModule),
      },
      {
        path: 'panel-rehabilitacion',
        loadChildren: () =>
          import('./components/panel-rehabilitacion/panel-rehabilitacion.module').then((m) => m.PanelRehabilitacionModule),
      },
      {
        path: 'no-asegurado',
        loadChildren: () =>
          import('./components/no-asegurado/no-asegurado.module').then((m) => m.NoAseguradoModule),
      },
      {
        path: 'kardex',
        loadChildren: () =>
          import('./components/kardex/kardex.module').then((m) => m.KardexModule),
      },
      {
        path: 'consultorio-usuario',
        loadChildren: () =>
          import('./components/consultorio-usuario/consultorio-usuario.module').then((m) => m.ConsultorioUsuarioModule),
      },
      {
        path: 'inhabilitacion',
        loadChildren: () =>
          import('./components/inhabilitacion/inhabilitacion.module').then((m) => m.InhabilitacionModule),
      },
    ],
  },
];
