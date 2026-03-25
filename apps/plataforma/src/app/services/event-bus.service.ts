import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { filter, map } from 'rxjs/operators';
import { MenuService } from './layouts/menu.service';

@Injectable({
  providedIn: 'root',
})
export class EventBusService {
  // private dataSource = new BehaviorSubject<string>('');
  // data = this.dataSource.asObservable();

  // constructor() { }

  // updatedDataSelection(data: string) {
  //   this.dataSource.next(data);
  // }

  private dataSource = new BehaviorSubject<unknown>(null);
  data = this.dataSource.asObservable();

  constructor(private menuService: MenuService) { }

  emit(event) {
    this.dataSource.next(event);
  }

  on(eventName, action) {
    return this.dataSource
      .pipe(
        filter((e: any) => e?.name === eventName),
        map((e: any) => e['data'])
      )
      .subscribe(action);
  }

  getAccess(data: any) {
    const menuId = data?.menu?.rolRecursoId ? data?.menu?.rolRecursoId : data?.menu?.id;
    return this.menuService.getAccess(data.user, menuId);
  }
}
