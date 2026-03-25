import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ConsultorioHorarioService, NoAseguradoService, ReporteService, ReservasService } from '@pgr-cns/services/cita-medica';
import { CentroMedicoService, ConsultorioService } from '@pgr-cns/services/vigencia';
import { LocalStorageService, MenubarService, SweetalertService, UbicacionService } from '@pgr-cns/shared/components';
import { MenuItem, MessageService, ConfirmationService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';
@Component({
  selector: 'pgr-cns-no-asegurado-list',
  templateUrl: './no-asegurado-list.component.html',
  styleUrls: ['./no-asegurado-list.component.scss']
})
export class NoAseguradoListComponent implements OnInit {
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
  consultorios: any = [];
  consultorioSelected: any;
  consultorioHorariosByCentroMedico: any = [];
  consultorioHorarios: any = [];
  consultorioHorarioSelected: any;
  idsConsultorios: any = [];
  openForm: boolean = false;
  dataForm: any;
  date: Date = new Date();
  params: any;
  pdf: any;
  fullSideBar: boolean = false;
  fileBlob: any;
  openFormTras: boolean = false;
  dataFormTras: any;

  constructor(
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private reservasService: ReservasService,
    private datePipe: DatePipe,
    private localStorage: LocalStorageService,
    private menuBarService: MenubarService,
    private reporteService: ReporteService,
    private noAseguradoService: NoAseguradoService,

  ) {
  }

  ngOnInit(): void {
    const keyParam = 'Lista de Programaciones';
    this.params = this.localStorage.getKey(keyParam);
    this.params = this.params ? JSON.parse(this.params) : null;
    this.changeStateMenu(true);
    this.getData(1, 10);
  }


  getData(page: number, take: number) {
    this.selectedItem = null;
    this.changeStateMenu(true);
    let filter = {
      search: this.search,
      pageNumber: page,
      pageSize: take,
    };
    this.loadingGrid = true;
    this.noAseguradoService.getPage(filter).subscribe((response) => {
      this.data = response;
      this.items = this.data.items;
      this.total = this.data.total;
      this.loadingGrid = false;
    });
  }

  paginate($event: any) {
    this.getData($event.page + 1, 10);
  }

  delete() {
    this.confirmationService.confirm({
      message: `¿Desea Anular la reserva de ${this.dataForm.hora.inicioDetalle} - ${this.dataForm.hora.finDetalle}?`,
      header: 'Confirmar Anulación',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => {
        this.reservasService.delete(this.dataForm.id).subscribe((response) => {
          this.getData(1, 10);
          this.changeStateMenu(true);
          this.dataForm = undefined;
          this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Se anulo correctamente la reserva' });
          return response;
        });
      },
      rejectLabel: 'No',
      reject: () => { },
    });
  }

  onRowSelect() {
    this.showForm = false;
    this.changeStateMenu(false);
    this.dataForm = this.selectedItem;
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
          label: 'Nuevo',
          icon: 'pi pi-fw pi-plus-circle',
          styleClass: 'commonButtons',
          command: () => {
            this.dataForm = null;
            this.openForm = true;
          },
        },
      ];
    } else {
      this.menuTable = [
        {
          label: 'Nuevo',
          icon: 'pi pi-fw pi-plus-circle',
          command: () => {
            this.dataForm = null;
            this.openForm = true;
          },
        },
        {
          label: 'Ver',
          icon: 'pi pi-fw pi-eye',
          styleClass: 'commonButtons',
          command: () => {
            this.dataForm = this.selectedItem;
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
    }
    this.getData(1, 10);
  }
}
