/* eslint-disable @typescript-eslint/no-explicit-any */
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

import { Subject } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { AuthService } from '../auth/auth.service';

@Injectable({
  providedIn: 'root',
})
export class MenuService {
  private menuSource = new Subject<string>();
  private resetSource = new Subject();

  menuSource$ = this.menuSource.asObservable();
  resetSource$ = this.resetSource.asObservable();

  readonly url: string;

  constructor(private http: HttpClient, private authService: AuthService) {
    if (environment.production) {
      this.url = `${environment.api}/catalogo/${environment.apiVersion}/`;
    } else {
      this.url = `${environment.apiSecurity}/${environment.apiVersion}/`;
    }
  }

  getMenu() {
    const usuario: any = this.authService.identityClaims;
    return this.http
      .get<any>(
        `${this.url}userRoles/userRolesTrees/${usuario.sub}`
      )
      .pipe(
        map((response) => {
          return response;
        })
      )
      .toPromise();
  }

  getMenuSalud() {
    const usuario: any = this.authService.identityClaims;
    return this.http
      .get<any>(
        `${this.url}userRoles/userRolesTreesDiferenciado/${usuario.sub}/salud`
      )
      .pipe(
        map((response) => {
          return response;
        })
      )
      .toPromise();
  }

  getPrivilegios() {
    const usuario: any = this.authService.identityClaims;
    return this.http
      .get<any>(`${this.url}userRoles/userRolesTrees/${usuario.sub}`)
      .pipe(
        map((response) => {
          return response;
        })
      )
  }

  getAccess(user: string, menu: number) {
    return this.http.get<any>(
      `${this.url}parameterUserRoles/users/${user}/rolesResources/${menu}`
    );
  }

  onMenuStateChange(key: string) {
    this.menuSource.next(key);
  }

  reset() {
    this.resetSource.next(null);
  }
}
