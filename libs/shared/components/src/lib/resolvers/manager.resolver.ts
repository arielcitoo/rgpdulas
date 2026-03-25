import { Injectable } from '@angular/core';
import {
  Resolve,
  RouterStateSnapshot,
  ActivatedRouteSnapshot,
} from '@angular/router';
import { Observable, of, Subscription, from } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { EventBusService } from '@event-bus';
import { LocalStorageService } from '../services/local-storage/local-storage.service';

@Injectable({
  providedIn: 'root',
})
export class ManagerResolver implements Resolve<boolean> {
  subscription: Subscription;
  keyMenu: any;

  constructor(
    private localStorage: LocalStorageService,
    public eventBus: EventBusService
  ) {
    this.lookForEvents();
  }

  resolve(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<any> {
    try {
      if (this.keyMenu.menu.id) {
        return from(this.eventBus.getAccess(this.keyMenu)).pipe(
          switchMap((data: any) => {
            this.localStorage.removeKey(this.keyMenu.menu.label);
            this.localStorage.setKey(
              this.keyMenu.menu.label,
              JSON.stringify(data)
            );
            return of(data);
          })
        );
      } else {
        return of(true);
      }
    } catch (error) {
      return of(true);
    }
  }

  lookForEvents() {
    this.eventBus.on('menuClicked', (data) => {
      this.keyMenu = data;
    });
  }
}
