import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { AppRoutingModule } from './app-routing.module';
import { EmptyRouteComponent } from './empty-route/empty-route.component';

@NgModule({
  declarations: [EmptyRouteComponent,
  ],
  imports: [CommonModule, AppRoutingModule],
  providers: [DatePipe],
})
export class ModulesUsuarioModule {}
