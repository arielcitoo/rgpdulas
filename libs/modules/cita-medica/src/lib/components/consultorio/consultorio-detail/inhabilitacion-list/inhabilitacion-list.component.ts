import { Component, Input, OnInit } from '@angular/core';
import { InhabilitacionService } from '@pgr-cns/services/cita-medica';
import { MenuItem, MessageService, ConfirmationService } from 'primeng/api';

@Component({
  selector: 'pgr-cns-inhabilitacion-list',
  templateUrl: './inhabilitacion-list.component.html',
  styleUrls: ['./inhabilitacion-list.component.scss']
})
export class InhabilitacionListComponent implements OnInit {
  @Input() consultorioId: number = 0;
  data: any;
  items: any[] = [];
  total = 0;
  rows = 10;

  menuTable: MenuItem[] = [];
  search: string = '';
  selectedItem: any;
  showForm: boolean = false;
  blockGrid = false;
  loadingGrid = false;
  openForm: boolean = false;
  dataForm: any;

  constructor(
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private inhabilitacionService: InhabilitacionService
  ) {
  }

  ngOnInit(): void {
    this.changeStateMenu(true);
    if (this.consultorioId > 0) {
      this.getData(1, 10);
    }
  }

  paginate($event: any) {
    this.getData($event.page + 1, 10);
  }

  getData(page: number, take: number) {
    let filter = {
      search: this.search,
      pageNumber: page,
      pageSize: take,
    };
    this.loadingGrid = true;
    this.inhabilitacionService
      .getPage(this.consultorioId, filter)
      .subscribe((response) => {
        this.data = response;
        this.items = this.data.items;
        this.total = this.data.total;
        this.loadingGrid = false;
      });
  }

  delete() {
    this.confirmationService.confirm({
      message: `¿Desea eliminar ${this.selectedItem.descripcion}?`,
      header: 'Confirmar Eliminación',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => {
        this.inhabilitacionService
          .delete(this.selectedItem.id)
          .subscribe((response) => {
            this.getData(1, 10);
            this.changeStateMenu(true);
            this.selectedItem = undefined;
            this.messageService.add({
              severity: 'success',
              summary: 'Éxito',
              detail: 'Se borró correctamente el almacén',
            });
            return response;
          });
      },
      rejectLabel: 'No',
      reject: () => { },
    });
  }

  onRowSelect(event: any) {
    this.showForm = false;
    this.changeStateMenu(false);
    this.dataForm = event.data;
  }

  onRowUnselect() {
    this.changeStateMenu(true);
  }

  closeForm() {
    this.showForm = false;
    this.blockGrid = false;
  }

  changeStateMenu(value: boolean) {
    if (value) {
      this.menuTable = [
        {
          label: 'Agregar Inhabilitacion',
          id: 'alm_alm-btnew',
          icon: 'pi pi-fw pi-plus-circle',
          command: () => {
            this.openForm = true;
            this.dataForm = null;
          },
        },
      ];
    } else {
      this.menuTable = [
        {
          label: 'Agregar Inhabilitacion',
          id: 'alm_alm-btnew',
          icon: 'pi pi-fw pi-plus-circle',
          command: () => {
            this.dataForm = null;
            this.openForm = true;
          },
        },
        {
          label: 'Editar',
          id: 'alm_alm-btedit',
          icon: 'pi pi-fw pi-pencil',
          styleClass: 'commonButtons',
          command: () => {
            this.dataForm = this.selectedItem;
            this.openForm = true;
          },
        },
      ];
    }
  }

  handleCloseForm($event: boolean) {
    this.openForm = $event;
    if ($event) {
      this.openForm = false;
      this.getData(1, 10);
      this.changeStateMenu(true);
    }
  }
}
