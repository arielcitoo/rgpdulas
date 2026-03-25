import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CentroMedicoService, ConsultorioService } from '@pgr-cns/services/vigencia';
import { LocalStorageService, MenubarService, UbicacionService } from '@pgr-cns/shared/components';
import { MenuItem, MessageService, ConfirmationService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-consultorio-list',
  templateUrl: './consultorio-list.component.html',
  styleUrls: ['./consultorio-list.component.scss'],
})
export class ConsultorioListComponent implements OnInit {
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
  centrosMedicos: any = [];
  centroMedicoSelected: any;
  openForm: boolean = false;
  dataForm: any;
  params: any;

  constructor(
    private router: Router,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private ubicacionService: UbicacionService,
    private centroMedicoService: CentroMedicoService,
    private consultorioService: ConsultorioService,
    private localStorage: LocalStorageService,
    private menuBarService: MenubarService,
  ) {
  }

  ngOnInit(): void {
    const keyParam = 'Consultorios';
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
      this.getCentrosMedicos();
    }

  }
  onChangeRegional(data: any) {
    this.getCentrosMedicos();
    this.getData(1, 10);
  }

  async getCentrosMedicos() {
    this.centrosMedicos = await lastValueFrom(this.centroMedicoService.getAll({ ubicacionRegionalId: this.regionalSelected }));
    this.centrosMedicos = this.menuBarService.hideOptions(
      'centroMedico',
      this.centrosMedicos,
      'id',
      this.params,
      null
    );
    this.centroMedicoSelected = this.centrosMedicos.length > 1 ? 0 : this.centrosMedicos[0].id;
    if (this.centroMedicoSelected > 0) {
      this.getData(1, 10);
    }
  }

  onChangeCentroMedico(data: any) {
    this.getData(1, 10);
  }

  paginate($event: any) {
    this.getData($event.page + 1, 10);
  }

  getData(page: number, take: number) {
    if (this.centroMedicoSelected > 0) {
      let filter = {
        regionalId: this.regionalSelected,
        centroMedicoId:
          this.centroMedicoSelected == undefined ||
            this.centroMedicoSelected == null
            ? 0
            : this.centroMedicoSelected,
        search: this.search,
        pageNumber: page,
        pageSize: take,
      };
      this.loadingGrid = true;
      this.consultorioService.getPage(filter).subscribe((response: any) => {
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
        this.consultorioService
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
      // this.menuTable = [
      //   {
      //     label: 'Apertura horario en Linea',
      //     id: 'alm_alm-btnew',
      //     icon: 'pi pi-fw pi-plus-circle',
      //     command: () => {
      //       this.openForm = true;
      //       this.dataForm = null;
      //     },
      //   },
      // ];
    } else {
      this.menuTable = [
        // {
        //   label: 'Configurar Horario',
        //   id: 'alm_alm-btnew',
        //   icon: 'pi pi-fw pi-plus-circle',
        //   command: () => {
        //     this.openForm = true;
        //     this.dataForm = null;
        //   },
        // },
        // {
        //   label: 'Editar',
        //   id: 'alm_alm-btedit',
        //   icon: 'pi pi-fw pi-pencil',
        //   styleClass: 'commonButtons',
        //   command: () => {
        //     this.openForm = true;
        //   },
        // },
        // {
        //   label: 'Eliminar',
        //   id: 'alm_alm-btdelete',
        //   icon: 'pi pi-fw pi-trash',
        //   styleClass: 'commonButtons',
        //   command: () => {
        //     this.delete();
        //   },
        // },
        {
          label: 'Ver',
          id: 'krd_ls-btview',
          icon: 'pi pi-fw pi-eye',
          styleClass: 'commonButtons',
          command: () => {
            this.router.navigate([
              `/admin/citaMedica/consultorio/consultorio-detail/${this.selectedItem.id}`,
            ]);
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
}
