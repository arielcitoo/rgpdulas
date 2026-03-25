import { Injectable } from '@angular/core';
import {
  Resolve,
  RouterStateSnapshot,
  ActivatedRouteSnapshot
} from '@angular/router';
import { Observable, of, Subscription } from 'rxjs';
import { EventBusService } from '../services/event-bus.service';

@Injectable({
  providedIn: 'root'
})
export class AccessResolver implements Resolve<boolean> {

  subscription: Subscription;
  keyMenu: any;

  constructor(public eventBus: EventBusService) {

  }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {
    return of(true);
  }
}
