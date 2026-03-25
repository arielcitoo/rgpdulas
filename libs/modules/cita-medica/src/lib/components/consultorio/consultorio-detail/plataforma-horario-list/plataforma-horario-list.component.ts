import { Component, Input, OnInit } from '@angular/core';
import { ConsultorioPlataformaHorarioService } from '@pgr-cns/services/cita-medica';
import { MenuItem, MessageService, ConfirmationService } from 'primeng/api';

@Component({
  selector: 'pgr-cns-plataforma-horario-list',
  templateUrl: './plataforma-horario-list.component.html',
  styleUrls: ['./plataforma-horario-list.component.scss']
})
export class PlataformaHorarioListComponent implements OnInit {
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
    private consultorioPlataformaHorarioService: ConsultorioPlataformaHorarioService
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
    this.consultorioPlataformaHorarioService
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
        this.consultorioPlataformaHorarioService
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
          label: 'Agregar Horario',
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
          label: 'Agregar Horario',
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

  getDiasAtencion(dias: any) {
    let diasAt = dias.map((x: any) => {
      let dia = this.diasAtencion.find((y: any) => y.value == x);
      return dia.descripcion;
    });
    return diasAt;
  }
}
