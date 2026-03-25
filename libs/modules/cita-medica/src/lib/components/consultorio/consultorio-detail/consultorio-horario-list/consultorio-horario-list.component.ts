import { Component, Input, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { ConsultorioHorarioService, HorarioService } from '@pgr-cns/services/cita-medica';
import { MenuItem, MessageService, ConfirmationService } from 'primeng/api';
@Component({
  selector: 'pgr-cns-consultorio-horario-list',
  templateUrl: './consultorio-horario-list.component.html',
  styleUrls: ['./consultorio-horario-list.component.scss'],
})
export class ConsultorioHorarioListComponent implements OnInit {
  @Input() consultorioId = 0;
  @Input() centroMedicoId = 0;
  data: any;
  items: any[] = [];
  total = 0;
  rows = 10;

  menuTable: MenuItem[] = [];
  search = '';
  selectedItem: any;
  showForm = false;
  blockGrid = false;
  loadingGrid = false;
  openForm = false;
  dataForm: any;
  openFormImport = false;
  fechaHoy: any;

  diasAtencion: any = [
    { descripcion: 'Lunes', value: 1 },
    { descripcion: 'Martes', value: 2 },
    { descripcion: 'Miercoles', value: 3 },
    { descripcion: 'Jueves', value: 4 },
    { descripcion: 'Viernes', value: 5 },
    { descripcion: 'Sabado', value: 6 },
    { descripcion: 'Domingo', value: 7 },
  ];

  constructor(
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private horarioService: HorarioService,
    private consultorioHorarioService: ConsultorioHorarioService,
    private datePipe: DatePipe,
  ) {
  }

  ngOnInit(): void {
    // this.getRegional();
    this.changeStateMenu(true);
    if (this.consultorioId > 0) {
      this.getData(1, 10);
    }
  }

  paginate($event: any) {
    this.getData($event.page + 1, 10);
  }

  getData(page: number, take: number) {
    const filter = {
      search: this.search,
      pageNumber: page,
      pageSize: take,
    };
    this.loadingGrid = true;
    this.consultorioHorarioService
      .getPage(this.consultorioId, filter)
      .subscribe((response) => {
        this.data = response;
        this.items = this.data.items;
        this.total = this.data.total;
        this.loadingGrid = false;
        this.fechaHoy = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
      });
  }

  delete() {
    this.confirmationService.confirm({
      message: `¿Desea eliminar ${this.selectedItem.horario.descripcion}?`,
      header: 'Confirmar Eliminación',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => {
        this.consultorioHorarioService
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
      reject: () => {
        //
      },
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
          label: 'Asignar Horario',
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
          label: 'Asignar Horario',
          icon: 'pi pi-fw pi-plus-circle',
          command: () => {
            this.dataForm = null;
            this.openForm = true;
          },
        },
        {
          label: 'Editar',
          icon: 'pi pi-fw pi-pencil',
          styleClass: 'commonButtons',
          command: () => {
            this.dataForm = this.selectedItem;
            this.openForm = true;
          },
        }
      ];
      if(this.selectedItem.estado && (this.selectedItem.fechaFin == null || this.selectedItem.fechaFin > this.fechaHoy)){
        this.menuTable.push(
        {
          label: 'Importar Reservas',
          icon: 'pi pi-fw pi-arrow-circle-down',
          styleClass: 'commonButtons',
          command: () => {
            this.openFormImport = true;
          },
        }
      );
      }
      if(this.selectedItem.estado == false && this.selectedItem.fechaFin == null){
        this.menuTable.push({
          label: 'Eliminar',
          icon: 'pi pi-fw pi-trash',
          styleClass: 'commonButtons',
          command: () => {
            this.delete();
          }
        });
      }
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

  getDiasAtencion(dias: any) {
    const diasAt = dias.map((x: any) => {
      const dia = this.diasAtencion.find((y: any) => y.value == x);
      return dia?.descripcion;
    });
    return diasAt;
  }

  handleCloseFormImport($event: boolean) {
    this.openFormImport = $event;
    if ($event) {
      this.openFormImport = false;
      // this.getData(1, 10);
      // this.changeStateMenu(true);
    }
  }
}
