import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'tipoAlmacen' })
export class TipoAlmacen implements PipeTransform {
  transform(value: number, arg1: any[]): string {
    if (arg1?.length > 0) {
      let f = arg1?.filter(tipo => tipo.value == value);
      const response = f?.length > 0 ? f[0].label : value;
      return response;
    }
    return String(value);
  }
}
