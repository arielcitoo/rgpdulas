import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { AuthGuardWithForcedLogin } from './services/auth/auth-guard-with-forced-login.service';

import { AuthCallbackComponent } from './views/auth/auth-callback/auth-callback.component';
import { LoginComponent } from './views/auth/login/login.component';

// const routes: Routes = [
//   {
//     path: 'child1',
//     children: [
//       { path: '**', loadChildren: () => import('./spa-host/spa-host.module').then(m => m.SpaHostModule), data: { app: 'child1' } }
//     ]
//   },
//   {
//     path: 'child2',
//     children: [
//       { path: '**', loadChildren: () => import('./spa-host/spa-host.module').then(m => m.SpaHostModule), data: { app: 'child2' } }
//     ]
//   }
// ];

const routes: Routes = [
  // { path: 'dashboard', children:  }
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'admin',
    loadChildren: () =>
      import('./layouts/main/main.module').then((m) => m.MainModule),
    canActivate: [AuthGuardWithForcedLogin],
  },
  { path: 'login', component: LoginComponent },
  { path: 'auth-callback', component: AuthCallbackComponent },
  { path: '**', redirectTo: '' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {})],
  exports: [RouterModule],
})
export class AppRoutingModule {}
