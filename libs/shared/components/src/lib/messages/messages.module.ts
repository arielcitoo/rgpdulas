import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MessagesRoutingModule } from './messages-routing.module';
import { ResourceComponent } from './resource/resource.component';
import { CardModule } from 'primeng/card';


@NgModule({
  declarations: [
    ResourceComponent
  ],
  imports: [
    CommonModule,
    MessagesRoutingModule,
    CardModule
  ]
})
export class MessagesModule { }
