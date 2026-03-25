import { Component, ElementRef, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { PrimeNGConfig } from 'primeng/api';
import { Observable } from 'rxjs';
import { AuthService } from './services/auth/auth.service';
import { EventBusService } from './services/event-bus.service';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'pgr-cns-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  isAuthenticated: Observable<boolean>;
  isDoneLoading: Observable<boolean>;
  canActivateProtectedRoutes: Observable<boolean>;
  theme: string;

  constructor(
    private router: Router,
    private authService: AuthService,
    public eventBus: EventBusService,
    private config: PrimeNGConfig,
    private http: HttpClient,
    private elementRef: ElementRef
  ) {
    this.isAuthenticated = this.authService.isAuthenticated$;
    this.isDoneLoading = this.authService.isDoneLoading$;
    this.canActivateProtectedRoutes =
      this.authService.canActivateProtectedRoutes$;

    // this.authService.runInitialLoginSequence();
    this.getStyles();
  }

  async getStyles() {
    const data: any = await this.http.get('assets/config-theme.json').toPromise();
    const root = document.documentElement;
    var dataCss: any = data?.default;

    switch (data?.theme) {
      case 'pgrsalud_orange':
        dataCss = data?.pgrsalud_orange;
        break;
      case 'pgrsalud_orange_dark':
        dataCss = data?.pgrsalud_orange_dark;
        break;
      case 'pgrsalud_blue_dark':
        dataCss = data?.pgrsalud_blue_dark;
        break;
      case 'staging':
        dataCss = data?.staging;
        break;
      case 'develop':
        dataCss = data?.develop;
        break;
      default:
        dataCss = data?.default;
    }

    if (dataCss) {
      // this.replaceLinkTheme('layout-cns-nacional');
      root.style.setProperty('--background-color', dataCss['background-color']);
      root.style.setProperty('--color-menu', dataCss['color-menu']);
      root.style.setProperty('--color-menu-inactive', dataCss['color-menu-inactive']);
      root.style.setProperty('--color-menu-inactive-hover', dataCss['color-menu-inactive-hover']);
      root.style.setProperty('--primary-color', dataCss['primary-color']);
      root.style.setProperty('--color-background-header', dataCss['color-background-header']);
      root.style.setProperty('--text-color', dataCss['text-color']);
      root.style.setProperty('--text-color-secondary', dataCss['text-color-secondary']);
      root.style.setProperty('--background-icon', dataCss['background-icon']);
    }
  }


  ngOnInit(): void {
    this.ConfigIdioma();
    // this.eventBus.emit({ name: 'msgFrmMicro2', data: 'Arielito' });
    this.authService.runInitialLoginSequence();
    this.router.events.subscribe((evt) => {
      if (!(evt instanceof NavigationEnd)) {
        return;
      }
      window.scrollTo(0, 0);
    });
  }

  login() {
    this.authService.login();
  }
  logout() {
    this.authService.logout();
  }
  refresh() {
    this.authService.refresh();
  }
  reload() {
    window.location.reload();
  }
  clearStorage() {
    localStorage.clear();
  }

  logoutExternally() {
    window.open(this.authService.logoutUrl);
  }

  get hasValidToken() {
    return this.authService.hasValidToken();
  }
  get accessToken() {
    return this.authService.accessToken;
  }
  get refreshToken() {
    return this.authService.refreshToken;
  }
  get identityClaims() {
    return this.authService.identityClaims;
  }
  get idToken() {
    return this.authService.idToken;
  }

  ConfigIdioma() {
    this.config.setTranslation({
      dayNames: ["Domingo", "Lunes", "Martes", "Miercoles", "Jueves", "Viernes", "Sabado"],
      dayNamesShort: ["Dom", "Lun", "Mar", "Mie", "Jue", "Vie", "Sab"],
      dayNamesMin: ["Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sa"],
      monthNames: ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"],
      monthNamesShort: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
    });
  }

}
