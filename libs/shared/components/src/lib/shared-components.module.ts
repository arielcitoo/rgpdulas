import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PdfViewerComponent } from './pdf-viewer/pdf-viewer.component';

import { LayoutsMainModule } from './layouts-main.module';
import { HelpersToolsModule } from './helpers/helpers-tools.module';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
  declarations: [PdfViewerComponent],
  imports: [
    CommonModule,
    LayoutsMainModule,
    HelpersToolsModule,
    ReactiveFormsModule
  ],
  exports: [LayoutsMainModule, HelpersToolsModule, PdfViewerComponent, CommonModule, ReactiveFormsModule],
})
export class SharedComponentsModule { }
