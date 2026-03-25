import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpResponse, HttpErrorResponse } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';
import { SweetalertService } from './sweetalert.service';
@Injectable()
export class JwtInterceptor implements HttpInterceptor {
  accessToken: any;

  constructor(
    private authService: AuthService,
    private sweetalertService: SweetalertService,
    private toastr: ToastrService
  ) {
    this.toastr.toastrConfig.positionClass = 'toast-bottom-right';
    this.toastr.toastrConfig.disableTimeOut = false;
  }

  private checkUrl(url: string): boolean {
    const found = [environment.issuer].find((u) => url.startsWith(u));
    return found ? true : false;
  }

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    if (this.checkUrl(request.url)) {
      return next.handle(request);
    }

    // Si la petición tiene header para manejar errores en componente, no interceptar errores
    const skipErrorHandling = request.headers.get('X-Skip-Error-Handling') === 'true';

    if (['GET', 'POST', 'PUT', 'DELETE'].indexOf(request.method) > -1) {
      if (request.method === 'GET' || request.method === 'POST') {
        if (request.url.indexOf('autocomplete=1') < 0) {
          this.sweetalertService.showWaiting(request.method);
        }
      } else {
        this.sweetalertService.showWaiting(request.method);
      }

    }

    this.accessToken = this.authService.accessToken;
    const headers = request.headers.set(
      'Authorization',
      'Bearer ' + this.accessToken
    );
    const requestClone = request.clone({
      headers,
    });
    return next.handle(requestClone).pipe(
      tap((evt) => {
        if (evt instanceof HttpResponse) {
          this.sweetalertService.closeModal();
        }
      }),
      catchError((err) => {
        this.sweetalertService.closeModal();
        
        // Si skipErrorHandling es true, pasar el error al componente sin procesarlo
        if (skipErrorHandling) {
          throw err; // Esto permite que el error llegue al componente
        }
        
        if (err instanceof HttpErrorResponse) {
          try {
            if (err.error) {
              console.log(err.error);
              if (err.error.status == 400) {
                let e = err.error.errors;
                if (e && Array.isArray(Object.values(e))) {
                  e = Object.values(e)
                  for (const i of e[0]) {
                    this.toastr.warning(i, "Error");
                  }
                }
                else {
                  for (const i in e) {
                    this.toastr.warning(e[i][0], i);
                  }
                }
                if (err.error?.detail) {
                  this.toastr.warning(err.error?.detail, "Advertencia");
                }
              }
              if (err.error.status == 500) {
                let e = err.error.errors;
                if (Array.isArray(Object.values(e))) {
                  e = Object.values(e)
                  for (const i of e[0]) {
                    this.toastr.warning(i, "Error");
                  }
                }
                else {
                  for (const i in e) {
                    this.toastr.warning(e[i][0], i);
                  }
                }
              }
              if (err.error.status == 404) {
                return next.handle(requestClone);
              }
            } else {
              this.normalError(err);
            }
          } catch (e) {
            console.log(e);
          }
        } else {
          this.normalError(err);
        }
        return of(err);
      })
    );
  }

  normalError(err: any) {
    this.sweetalertService.showMessageCallback(
      '¡Ocurrio un Error!',
      err?.message,
      'error',
      20000
    );
  }
}
