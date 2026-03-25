import { formatNumber } from '@angular/common';
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'moneda'
})
export class MonedaPipe implements PipeTransform {
  transform(value: number, args?: string[]): string {
    if (value < 10) {
      return formatNumber(value, 'en-US', `1.${args[0]}`)
    } else {
      return formatNumber(value, 'en-US', `2.${args[0]}`)
    }
  }
}
