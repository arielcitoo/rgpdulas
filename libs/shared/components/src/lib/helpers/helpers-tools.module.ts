import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { TipoAlmacen } from './pipes/almacenes/tipoAlmacen.pipe';
import { SiNoPipe } from './pipes/siNo.pipe';
import { ValidatorColorDirective } from './directives/validator-color.directive';
import { MonedaPipe } from './pipes/moneda.pipe';
import { SafeHtmlPipe } from './pipes/safe-html.pipe';
import { DateMaskDirective } from './directives/date-mask.directive';
import { SafePipe } from './pipes/safe.pipe';

export const helpersToolsRoutes: Route[] = [];

@NgModule({
  imports: [CommonModule, RouterModule],
  exports: [
    ValidatorColorDirective,
    SiNoPipe,
    TipoAlmacen,
    MonedaPipe,
    SafeHtmlPipe,
    DateMaskDirective,
    SafePipe,
  ],
  declarations: [
    ValidatorColorDirective,
    SiNoPipe,
    TipoAlmacen,
    MonedaPipe,
    MonedaPipe,
    SafeHtmlPipe,
    DateMaskDirective,
    SafePipe
  ]
})
export class HelpersToolsModule { }
