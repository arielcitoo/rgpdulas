import { Component, OnInit } from '@angular/core';
import { EventBusService } from '../../../services/event-bus.service';
import { environment } from '../../../../environments/environment';
import { MenuService } from '../../../services/layouts/menu.service';
import { MainComponent } from '../main.component';

@Component({
  selector: 'pgr-cns-menu',
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.scss'],
})
export class MenuComponent implements OnInit {
  model: any[] = [];
  modelBackup: any[] = [];
  modelSearch: any[] = [];
  user: any;
  buscar = '';

  constructor(
    public app: MainComponent,
    private menuService: MenuService,
    public eventBus: EventBusService
  ) { }

  ngOnInit() {
    // this.eventBus.data.subscribe(message => {
    //   console.log(message);
    // });
    this.model = environment.staticMenu
      ? [
        { label: 'Inicio', routerLink: ['/admin'] },
        //  {
        //   label: 'Almacenes',
        //   routerLink: ['/admin/almacenes'],
        //   items: [
        //     {
        //       label: 'Configuraciones',
        //       routerLink: ['/admin/almacenes/configuraciones'],
        //       items: [
        //         {
        //           label: 'Unidades de medida',
        //           routerLink: [
        //             '/admin/almacenes/configuraciones/unidadMedida',
        //           ],
        //         },
        //         {
        //           label: 'Categorías',
        //           routerLink: ['/admin/almacenes/configuraciones/categoria'],
        //         },
        //         {
        //           label: 'Articulos',
        //           routerLink: ['/admin/almacenes/configuraciones/articulos'],
        //         },
        //         {
        //           label: 'Almacenes',
        //           routerLink: ['/admin/almacenes/configuraciones/almacenes'],
        //         },
        //       ],
        //     },
        //     {
        //       label: 'Movimientos',
        //       routerLink: ['/admin/almacenes/movimientos/lista-movimientos'],
        //     },
        //     {
        //       label: 'Kardex',
        //       routerLink: ['/admin/almacenes/kardex/articulo-saldos'],
        //     },

        //     {
        //       label: 'Formularios',
        //       routerLink: ['/admin/almacenes/movimientos-formulario'],
        //       items: [
        //         {
        //           label: 'DL-8',
        //           routerLink: [
        //             '/admin/almacenes/movimientos-formulario/tipo/5',
        //           ],
        //         },
        //         {
        //           label: 'DCA-1',
        //           routerLink: [
        //             '/admin/almacenes/movimientos-formulario/tipo/1',
        //           ],
        //         },
        //         {
        //           label: 'DL-10',
        //           routerLink: [
        //             '/admin/almacenes/movimientos-formulario/tipo/2',
        //           ],
        //         },
        //         {
        //           label: 'DM-307',
        //           routerLink: [
        //             '/admin/almacenes/movimientos-formulario/tipo/7',
        //           ],
        //         },
        //         {
        //           label: 'Inventario',
        //           routerLink: [
        //             '/admin/almacenes/movimientos-formulario/tipo/8',
        //           ],
        //         },
        //       ],
        //     },
        //   ],
        // },
      ]
      : [{ label: 'Inicio', routerLink: ['/admin'] },/*,{ label: 'Usuario', routerLink: ['/admin/usuario/usuario-detail'] }*/
      // { label: 'Plataforma en Línea', routerLink: ['/admin/citaMedica/horario-en-linea/horario-en-linea-list'] }
    ];
    this.getMenu();
  }

  changeTheme(theme) {
    const themeLink: HTMLLinkElement = document.getElementById(
      'theme-css'
    ) as HTMLLinkElement;
    const href = 'assets/theme/theme-' + theme + '.css';

    this.replaceLink(themeLink, href);
  }

  changeLayout(layout) {
    const layoutLink: HTMLLinkElement = document.getElementById(
      'layout-css'
    ) as HTMLLinkElement;
    const href = 'assets/layout/css/layout-' + layout + '.css';

    this.replaceLink(layoutLink, href);
  }

  isIE() {
    return /(MSIE|Trident\/|Edge\/)/i.test(window.navigator.userAgent);
  }

  replaceLink(linkElement, href) {
    if (this.isIE()) {
      linkElement.setAttribute('href', href);
    } else {
      const id = linkElement.getAttribute('id');
      const cloneLinkElement = linkElement.cloneNode(true);

      cloneLinkElement.setAttribute('href', href);
      cloneLinkElement.setAttribute('id', id + '-clone');

      linkElement.parentNode.insertBefore(
        cloneLinkElement,
        linkElement.nextSibling
      );

      cloneLinkElement.addEventListener('load', () => {
        linkElement.remove();
        cloneLinkElement.setAttribute('id', id);
      });
    }
  }

  async getMenu() {
    if (!environment.staticMenu) {
      const responseMenu = await this.menuService.getMenuSalud();
      const menu = JSON.parse(responseMenu.recurso);
      const data = this.getItems(menu);
      this.model = this.model.concat(data);

      this.model.push(this.getItems(menu));
    }
    this.modelBackup = this.model;
  }

  getItems(item) {
    let x = {};
    const response = [];
    for (const i of item) {
      if (i.children.length > 0) {
        x = {
          id: i.key,
          label: i.label,
          routerLink: [i.data],
          items: this.getItems(i.children),
          rolRecursoId: i.rolRecursoId

        };
      } else {
        x = {
          id: i.key,
          label: i.label,
          routerLink: [i.data],
          rolRecursoId: i.rolRecursoId

        };
      }
      response.push(x);
    }
    return response;
  }

  onMenuClick() {
    this.app.onMenuClick();
  }
  onKey() {
    this.model = this.modelBackup;
    this.modelSearch = [];
    if (this.buscar != '') {
      this.findMenu(this.model);
      this.model = this.modelSearch;
    }
  }

  findMenu(model: unknown[]) {
    model.map((node: any) => {
      if (node.items) {
        this.findMenu(node.items);
      } else {
        if (
          node.label?.toLowerCase().indexOf(this.buscar?.toLowerCase()) > -1
        ) {
          this.modelSearch.push(node);
        }
      }
      return node;
    });
  }
}
