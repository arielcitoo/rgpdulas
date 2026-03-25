import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth/auth.service';
import { Observable, Subscription } from 'rxjs';

@Component({
  selector: 'pgr-cns-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit, OnDestroy {
  isAuthenticated: Observable<boolean>;
  stream: Subscription;
  public loading = false;
  constructor(private router: Router, private authService: AuthService) {
    this.isAuthenticated = authService.isAuthenticated$;
  }

  public ngOnInit() {
    this.loading = true;
    this.authService.login('/auth-callback');
    // this.stream = this.authService.canActivateProtectedRoutes$.subscribe(yes => {
    //   if (yes) {
    //     return this.router.navigate(['/admin']);
    //   }
    //   console.log(yes);
    // });
  }

  public ngOnDestroy() {
    this.stream.unsubscribe();
  }

  public login() {
    this.loading = true;
    this.authService.login('/auth-callback');
  }

  // login() { this.authService.login(); }
  logout() {
    this.authService.logout();
  }
}
