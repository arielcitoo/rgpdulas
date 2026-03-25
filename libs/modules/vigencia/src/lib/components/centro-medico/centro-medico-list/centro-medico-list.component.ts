import { Component, OnInit } from '@angular/core';
import { CentroMedicoService } from '@pgr-cns/services/vigencia';
import { LocalStorageService, MenubarService, UbicacionService } from '@pgr-cns/shared/components';
import { MenuItem, MessageService, ConfirmationService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-centro-medico-list',
  templateUrl: './centro-medico-list.component.html',
  styleUrls: ['./centro-medico-list.component.scss']
})
export class CentroMedicoListComponent implements OnInit {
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
  regionales: any = [];
  regionalSelected: any;
  openForm: boolean = false;
  dataForm: any;
  params: any;
  openFormUbi: boolean = false;
  dataFormUbi: any;

  constructor(
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private ubicacionService: UbicacionService,
    private centroMedicoService: CentroMedicoService,
    private localStorage: LocalStorageService,
    private menuBarService: MenubarService,
  ) {
  }

  ngOnInit(): void {
    const keyParam = 'Centros Medicos';
    this.params = this.localStorage.getKey(keyParam);
    this.params = this.params ? JSON.parse(this.params) : null;
    this.getRegional();
    this.changeStateMenu(true);
  }

  async getRegional() {
    this.regionales = await lastValueFrom(this.ubicacionService.getAll({}));
    this.regionales = this.menuBarService.hideOptions(
      'regional',
      this.regionales,
      'id',
      this.params,
      null
    );
    this.regionalSelected = this.regionales.length > 1 ? 0 : this.regionales[0].id;
    if (this.regionalSelected > 0) {
      this.getData(1, 10);
    }
  }

  onChangeRegional() {
    this.getData(1, 10);
  }

  paginate($event: any) {
    this.getData($event.page + 1, 10);
  }

  getData(page: number, take: number) {
    if (this.regionalSelected > 0) {
      let filter = {
        ubicacionRegionalId: this.regionalSelected,
        search: this.search,
        pageNumber: page,
        pageSize: take,
      };
      this.loadingGrid = true;
      this.centroMedicoService.getPage(filter).subscribe((response: any) => {
        this.data = response;
        this.items = this.data.items;
        this.total = this.data.totalCount;
        this.loadingGrid = false;
      });
    }
  }

  delete() {
    this.confirmationService.confirm({
      message: `¿Desea eliminar ${this.dataForm.descripcion}?`,
      header: 'Confirmar Eliminación',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => {
        this.centroMedicoService
          .delete(this.dataForm.id)
          .subscribe((response: any) => {
            this.getData(1, 10);
            this.changeStateMenu(true);
            this.dataForm = undefined;
            this.messageService.add({
              severity: 'success',
              summary: 'Éxito',
              detail: 'Se borró correctamente el consultorio',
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

  onRowUnselect(event: any) {
    this.changeStateMenu(true);
  }

  closeForm() {
    this.showForm = false;
    this.blockGrid = false;
  }

  changeStateMenu(value: boolean) {
    if (value) {
      this.menuTable = [
      ];
    } else {
      this.menuTable = [
        {
          label: 'Editar',
          id: 'alm_alm-btedit',
          icon: 'pi pi-fw pi-pencil',
          styleClass: 'commonButtons',
          command: () => {
            this.openForm = true;
          },
        },
        {
          label: 'Ubicación',
          id: 'alm_alm-btedit',
          icon: 'pi pi-fw pi-map-marker',
          styleClass: 'commonButtons',
          command: () => {
            this.openFormUbi = true;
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
    }
  }

  handleCloseFormUbicacion($event: boolean) {
    this.openFormUbi = $event;
    if ($event) {
      this.openFormUbi = false;
      this.getData(1, 10);
    }
  }
}
