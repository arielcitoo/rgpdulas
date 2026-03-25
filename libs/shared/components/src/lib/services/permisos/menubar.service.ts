import { Injectable } from '@angular/core';
import { MenuItem } from 'primeng/api';

@Injectable({
  providedIn: 'root',
})
export class MenubarService {
  constructor() {}

  disableMenuOptions(menu: MenuItem[], permisos: any): MenuItem[] {
    if (permisos.data) {
      for (let i = 0; i < menu.length; i++) {
        const permission = permisos.data as any[];
        const item = permission.find((item: any) => item.nombre == menu[i].id);
        if (item) {
          if (item.valores.length > 0) {
            const value = String(item.valores[0].valor);
            menu[i].disabled = true;
            if (value == 'true') menu[i].disabled = false;
          }
        }
      }
    }
    return menu;
  }

  hideOptions(
    control: string,
    data: any[],
    property: string,
    permisos: any,
    hasAll: any
  ): any[] {
    if (hasAll) {
      data = [hasAll, ...data];
    }
    if (permisos.data) {
      const itemPermiso: any = permisos.data.find(
        (item) => item.nombre == control
      );
      if (itemPermiso) {
        const itemsVisibles: any[] = this.mapValuesDrop(itemPermiso.valores);
        if (itemsVisibles.indexOf('0') > -1) {
          return data;
        } else {
          return data.filter((item) => {
            return itemsVisibles.indexOf(String(item[property])) > -1;
          });
        }
      }
    }
    return data;
  }

  mapValuesDrop(values: any[]): any[] {
    const array = values.map((item) => {
      return item.valor;
    });
    return array;
  }
}
