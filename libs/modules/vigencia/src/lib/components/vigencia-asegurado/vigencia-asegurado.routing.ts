import { Route } from '@angular/router';
import { AccesGuard, ManagerResolver } from '@pgr-cns/shared/components';
import { VigenciaComponent } from '../../vigencia.component';
import { DetalleAseguradoComponent } from './detalle-asegurado/detalle-asegurado.component';
import { VigenciaAseguradoListComponent } from './vigencia-asegurado-list/vigencia-asegurado-list.component';

export const vigenciaAseguradoRoutes: Route[] = [
  {
    path: '',
    component: VigenciaComponent,
    children: [
      {
        path: 'vigencia-asegurado-list',
        component: VigenciaAseguradoListComponent,
        resolve: { manager: ManagerResolver }
        , canActivate: [AccesGuard]
      },
      { path: 'detalle-asegurado/:aseguradoId', component: DetalleAseguradoComponent, canActivate: [AccesGuard] },
      { path: 'detalle-asegurado/:ci/:externo', component: DetalleAseguradoComponent, canActivate: [AccesGuard] },
    ],
  },
];
