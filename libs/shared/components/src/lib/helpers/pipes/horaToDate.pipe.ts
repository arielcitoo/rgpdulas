import { Injectable, Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'horaToDate' })
@Injectable({ providedIn: 'root' }) // <- importante
export class HoraToDate implements PipeTransform {
  transform(value: string): Date | null {
    if (!value) return null;
    const [hours, minutes] = value.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
  }
}
