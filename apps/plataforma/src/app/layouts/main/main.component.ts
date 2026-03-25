import { Component, OnInit } from '@angular/core';
import { MenuService } from '../../services/layouts/menu.service';
import { AuthService } from '../../services/auth/auth.service';
// import { NotificationService } from '../../services/notification.service';
// import { MenuService } from 'src/app/services/layouts/menu.service';
// import { AuthService } from 'src/app/services/auth/auth.service';

@Component({
  selector: 'pgr-cns-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss'],
})
export class MainComponent {
  public menuMode = 'static';

  public menuActive = true;

  public topbarMenuActive = false;

  activeTopbarItem: Element;

  menuClick: boolean;

  menuButtonClick: boolean;

  topbarMenuButtonClick: boolean;

  menuHoverActive: boolean;

  configActive: boolean;

  configManualActive: boolean;

  configClick: boolean;
  manualClick: boolean;

  totalNotifications: number;

  notifications: any[];

  constructor(
    private menuService: MenuService,
    private authService: AuthService,
    // private notificationService: NotificationService
  ) {
    // this.notificationService.getAlmacenNotification(6).subscribe((response) => {
    //   try {
    //     this.totalNotifications = (response as []).length;
    //     this.notifications = response as [];
    //   } catch (error) {
    //     this.totalNotifications = 0;
    //     this.notifications = [];
    //   }
    // });
  }

  onMenuButtonClick(event: Event) {
    this.menuButtonClick = true;
    this.menuActive = !this.menuActive;
    event.preventDefault();
  }

  onTopbarMenuButtonClick(event: Event) {
    this.topbarMenuButtonClick = true;
    this.topbarMenuActive = !this.topbarMenuActive;
    event.preventDefault();
  }

  onTopbarItemClick(event: Event, item: Element) {
    this.topbarMenuButtonClick = true;

    if (this.activeTopbarItem === item) {
      this.activeTopbarItem = null;
    } else {
      this.activeTopbarItem = item;
    }
    event.preventDefault();
  }

  onTopbarSubItemClick(event) {
    event.preventDefault();
  }

  onLayoutClick() {
    if (!this.menuButtonClick && !this.menuClick) {
      if (this.menuMode === 'horizontal') {
        this.menuService.reset();
      }

      if (
        this.isMobile() ||
        this.menuMode === 'overlay' ||
        this.menuMode === 'popup'
      ) {
        this.menuActive = false;
      }

      this.menuHoverActive = false;
    }

    if (!this.topbarMenuButtonClick) {
      this.activeTopbarItem = null;
      this.topbarMenuActive = false;
    }

    if (this.configActive && !this.configClick) {
      this.configActive = false;
    }

    if (this.configManualActive && !this.manualClick) {
      this.configManualActive = false;
    }

    this.configClick = false;
    this.manualClick = false;

    this.menuButtonClick = false;
    this.menuClick = false;
    this.topbarMenuButtonClick = false;
  }

  onMenuClick() {
    this.menuClick = true;
  }

  isMobile() {
    return window.innerWidth < 1025;
  }

  isHorizontal() {
    return this.menuMode === 'horizontal';
  }

  isTablet() {
    const width = window.innerWidth;
    return width <= 1024 && width > 640;
  }
  logout() {
    this.authService.logout();
    return false;
  }

  onConfigClick(event) {
    this.configClick = true;
  }
  onManualClick(event) {
    this.manualClick = true;
  }
}
