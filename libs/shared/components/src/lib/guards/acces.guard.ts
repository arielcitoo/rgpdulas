import { inject, Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router } from '@angular/router';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { MenuService } from 'apps/plataforma/src/app/services/layouts/menu.service';
import { Observable, from, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Menu } from '../models/menu';
import { HttpErrorResponse } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class AccesGuard implements CanActivate {

  private router = inject(Router);
  private menuService = inject(MenuService);

  private hasAccess(route: string, menu: Menu[]): boolean {
    for (const item of menu) {
      if (item.data === route && item.data !== '/admin') {
        return true;
      } else if (item.children && item.children.length > 0) {
        if (this.hasAccess(route, item.children)) {
          return true;
        }
      }
    }
    return false;
  }

  private hasAccessInHierarchy(route: string, menu: Menu[]): boolean {
    const routeParts = route.split('/').filter(part => part);
    while (routeParts.length > 1) {
      routeParts.pop();
      const partialRoute = `/${routeParts.join('/')}`;
      if (this.hasAccess(partialRoute, menu) && partialRoute !== '/admin') {
        return true;
      }
    }
    return false;
  }

canActivate(route: ActivatedRouteSnapshot): Observable<boolean> {
    const fullRoutePath = route.pathFromRoot
      .map(segment => segment.routeConfig?.path)
      .filter(Boolean)
      .join('/');
    const fullPathWithAdmin = `/${fullRoutePath}`;
    return from(this.menuService.getMenu()).pipe(
      map(responseMenu => {
        const menu = JSON.parse(responseMenu.recurso);
        const isAllowed = this.hasAccess(fullPathWithAdmin, menu) || this.hasAccessInHierarchy(fullPathWithAdmin, menu);
        if (!isAllowed) {
          this.router.navigate(['/admin/release/msj/401']);
        }
        return isAllowed;
      }),
      catchError((error: HttpErrorResponse) => {
        const statusCode = error.status;
        this.router.navigate([`/admin/release/msj/${statusCode}`]);
        return of(false);
      })
    );
  }
}
