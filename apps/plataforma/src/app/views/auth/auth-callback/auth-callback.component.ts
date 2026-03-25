import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth/auth.service';

import { Subscription } from 'rxjs';

@Component({
  selector: 'pgr-cns-auth-callback',
  templateUrl: './auth-callback.component.html',
  styles: [],
})
export class AuthCallbackComponent implements OnInit, OnDestroy {
  stream: Subscription;

  constructor(private authService: AuthService, private router: Router) {}

  public ngOnInit() {
    this.stream = this.authService.canActivateProtectedRoutes$.subscribe(
      (yes) => {
        if (yes) {
          return this.router.navigate(['/admin']);
        } else {
          return this.router.navigate(['/login']);
        }
      }
    );
  }

  public ngOnDestroy() {
    this.stream.unsubscribe();
  }
}
