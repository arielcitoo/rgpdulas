import { Component, OnInit } from '@angular/core';
import { ConsultorioService, CentroMedicoService, AdscripcionTemporalService } from '@pgr-cns/services/vigencia';
import { LocalStorageService, MenubarService, UbicacionService } from '@pgr-cns/shared/components';
import { MenuItem, MessageService, ConfirmationService } from 'primeng/api';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-validacion-adscripcion-list',
  templateUrl: './validacion-adscripcion-list.component.html',
  styleUrls: ['./validacion-adscripcion-list.component.scss']
})
export class ValidacionAdscripcionListComponent implements OnInit {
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
  allConsultorios: any = [];

  optionsEstado: any = [
    { value: false, descripcion: "PENDIENTE" },
    { value: true, descripcion: "CONCLUIDO" },
  ];
  estadoSelected: any = false;

  constructor(
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private ubicacionService: UbicacionService,
    private centroMedicoService: CentroMedicoService,
    private consultorioService: ConsultorioService,
    private localStorage: LocalStorageService,
    private menuBarService: MenubarService,
    private adscripcionTemporalService: AdscripcionTemporalService
  ) {
  }

  ngOnInit(): void {
    const keyParam = 'Validación Consultorios';
    this.params = this.localStorage.getKey(keyParam);
    this.params = this.params ? JSON.parse(this.params) : null;
    this.getDataDropdowns();
    this.getRegional();
    this.changeStateMenu(true);
  }

  getDataDropdowns() {
    forkJoin([
      this.consultorioService.getAllConsultorios({}),
    ]).subscribe((allResult: any) => {
      this.allConsultorios = allResult[0];
    });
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
        centroMedicoId:
          this.centroMedicoSelected == undefined || this.centroMedicoSelected == null ? 0 : this.centroMedicoSelected,
        estado: this.estadoSelected,
        search: this.search,
        pageNumber: page,
        pageSize: take,
      };
      this.loadingGrid = true;
      this.adscripcionTemporalService.getPage(filter).subscribe((response: any) => {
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
      this.menuTable = [];
    } else {
      this.menuTable = [
        {
          label: 'Ver',
          icon: 'pi pi-fw pi-eye',
          command: () => {
            this.openForm = true;
          },
        }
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

  getConsultorioDescripcion(id: number) {
    let cons = this.allConsultorios.find((x: any) => x.id == id);
    return cons;
  }
}
