import { Component, ElementRef, Input, OnInit, ViewEncapsulation } from '@angular/core';
import { AuthService } from '../../../services/auth/auth.service';
import { MainComponent } from '../main.component';
import { HttpClient } from '@angular/common/http';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { environment } from '@env/environment';

@Component({
  selector: 'pgr-cns-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
})
export class HeaderComponent implements OnInit {
  totalNotifications = '25';

  user: any;
  regional = "";

  constructor(
    public app: MainComponent,
    private authService: AuthService,
    private http: HttpClient,
    private elementRef: ElementRef
  ) {
    this.getLogo();
  }

  async getLogo() {
    const data: any = await this.http.get('assets/config-theme.json').toPromise();
    this.regional = data ? data.regional : "";
    // if (data?.theme == 'nacional') {
    //   const imgElement = this.elementRef.nativeElement.querySelector('#logo-pgr');
    //   imgElement.src = `assets/layout/images/logo-pgr_nacional.png`;
    // }
  }

  ngOnInit(): void {
    this.user = this.authService.identityClaims;
  }

  onConfigButtonClick(event) {
    this.app.configActive = !this.app.configActive;
    this.app.configClick = true;
    event.preventDefault();
  }

  onManualButtonClick(event) {
    this.app.configManualActive = !this.app.configManualActive;
    this.app.manualClick = true;
    event.preventDefault();
  }

  setting(event){
    window.open(`${environment.issuer}/Identity/Account/Manage`, "_blank");
    event.preventDefault();
  }
}
