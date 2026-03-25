import { Route } from '@angular/router';
import { ManagerResolver, AccesGuard } from '@pgr-cns/shared/components';
import { AdscripcionComponent } from './adscripcion.component';
import { AseguradoDetailComponent } from './asegurado-detail/asegurado-detail.component';
import { AseguradoListComponent } from './asegurado-list/asegurado-list.component';
import { ValidacionAdscripcionListComponent } from './validacion-adscripcion-list/validacion-adscripcion-list.component';

export const adscripcionRoutes: Route[] = [
  {
    path: '',
    component: AdscripcionComponent,
    children: [
      {
        path: 'asegurado-list', component: AseguradoListComponent,
        resolve: { manager: ManagerResolver }
        , canActivate: [AccesGuard]
      },
      { path: 'asegurado-detail/:aseguradoId', component: AseguradoDetailComponent, canActivate: [AccesGuard] },
      { path: 'asegurado-detail/:aseguradoId/:isCitaMedica', component: AseguradoDetailComponent, canActivate: [AccesGuard] },
      {
        path: 'validacion-list', component: ValidacionAdscripcionListComponent,
        resolve: { manager: ManagerResolver }
        , canActivate: [AccesGuard]
      },
    ],
  },
];
