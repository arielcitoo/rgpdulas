/* eslint-disable @nrwl/nx/enforce-module-boundaries */
import { Component, OnInit, ViewChild } from '@angular/core';
import { HorarioEnLineaService } from '@pgr-cns/services/cita-medica';
import { CentroMedicoService } from '@pgr-cns/services/vigencia';
import { LocalStorageService, MenubarService, UbicacionService } from '@pgr-cns/shared/components';
import { MenuItem, MessageService, ConfirmationService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';
import { HorarioEnLineaFormComponent } from '../horario-en-linea-form/horario-en-linea-form.component';


@Component({
  selector: 'pgr-cns-horario-en-linea-list',
  templateUrl: './horario-en-linea-list.component.html',
  styleUrls: ['./horario-en-linea-list.component.scss'],
})
export class HorarioEnLineaListComponent implements OnInit {
  regionales: any = [];
  centrosMedicos: any = [];
  regionalSelected: any;
  centroMedicoSelected: any;
  params: any;

  data: any;
  record: any;
  items: any[] = [];
  selectedItem: any;
  filter: any;

  turnos: any = [
    { descripcion: 'Mañana', value: 1 },
    { descripcion: 'Tarde', value: 2 },
    { descripcion: 'Noche', value: 3 },
  ];

  rangoHabilitacion: any = [
    { descripcion: 'Dia', value: 1 },
    { descripcion: 'Semana', value: 2 },
    { descripcion: 'Mes', value: 3 }
  ];

  total = 0;
  rows = 10;
  menuTable: MenuItem[] = [];
  search = '';

  showForm = false;
  blockGrid = false;
  loadingGrid = false;
  openForm = false;

  diasSemana: string[] = ['DOM', 'LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB'];

  @ViewChild(HorarioEnLineaFormComponent) form!: HorarioEnLineaFormComponent;

  constructor(
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private ubicacionService: UbicacionService,
    private centroMedicoService: CentroMedicoService,
    private horarioEnLineaService: HorarioEnLineaService,
    private localStorage: LocalStorageService,
    private menuBarService: MenubarService,
  ) {
  }

  ngOnInit(): void {
    const keyParam = 'Plataforma Citas';
    this.params = this.localStorage.getKey(keyParam);
    this.params = this.params ? JSON.parse(this.params) : null;
    this.getRegionales();
    this.changeStateMenu(true);
  }

  async getRegionales() {
    this.regionales = await lastValueFrom(this.ubicacionService.getAll({}));
    this.regionales = this.menuBarService.hideOptions('regional', this.regionales, 'id', this.params, null);
    this.regionalSelected = this.regionales.length > 1 ? 0 : this.regionales[0].id;
    if (this.regionalSelected > 0) {
      this.getCentrosMedicos();
    }
  }

  async getCentrosMedicos() {
    this.centrosMedicos = await lastValueFrom(this.centroMedicoService.getAll({ ubicacionRegionalId: this.regionalSelected }));
    this.centrosMedicos = this.menuBarService.hideOptions('centroMedico', this.centrosMedicos, 'id', this.params, null);
    this.centroMedicoSelected = this.centrosMedicos.length > 1 ? 0 : this.centrosMedicos[0].id;
    if (this.centroMedicoSelected > 0) {
      this.getData(1, 10);
    }
  }

  getData(page: number, take: number) {
    if (this.centroMedicoSelected > 0) {
      const filter = {
        regionalId: this.regionalSelected,
        centroMedicoId: this.centroMedicoSelected || 0,
        search: this.search,
        pageNumber: page,
        pageSize: take,
      };

      this.loadingGrid = true;
      this.horarioEnLineaService.getPage(filter).subscribe((response: any) => {
        this.data = response;
        this.items = this.data.items.map((item: any) => {
          const rangoHabilitacion = this.getRangoHabilitacion(item.rangoHabilitacion);
          return {
            ...item,
            rangoHabilitacionDescripcion: rangoHabilitacion?.descripcion || ''
          };
        });
        this.total = this.data.totalCount;
        this.loadingGrid = false;
      });
    }
  }

  delete() {
    this.confirmationService.confirm({
      message: `¿Desea eliminar este registro?`,
      header: 'Confirmar Eliminación',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => {
        this.horarioEnLineaService.delete(this.record.id).subscribe((response: any) => {
          this.getData(1, 10);
          this.changeStateMenu(true);
          this.record = undefined;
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

  onChangeRegional(data: any) {
    this.getCentrosMedicos();
    this.getData(1, 10);
  }

  onChangeCentroMedico(data: any) {
    this.getData(1, 10);
  }

  paginate($event: any) {
    this.getData($event.page + 1, 10);
  }

  onRowSelect(event: any) {
    this.showForm = false;
    this.changeStateMenu(false);
    this.record = event.data;
  }

  onRowUnselect(event: any) {
    this.changeStateMenu(true);
  }

  changeStateMenu(value: boolean) {
    if (value) {
      this.menuTable = [
        {
          label: 'Nuevo',
          id: 'alm_alm-btnew',
          icon: 'pi pi-fw pi-plus-circle',
          command: () => {
            this.form.showCreate();
          },
        },
      ];
    } else {
      this.menuTable = [
        {
          label: 'Nuevo',
          id: 'alm_alm-btnew',
          icon: 'pi pi-fw pi-plus-circle',
          command: () => {
            this.form.showCreate();
          },
        },
        {
          label: 'Editar',
          id: 'alm_alm-btedit',
          icon: 'pi pi-fw pi-pencil',
          styleClass: 'commonButtons',
          command: () => {
            this.form.showEdit(this.record);
          },
        },
        {
          label: 'Eliminar',
          id: 'alm_alm-btdelete',
          icon: 'pi pi-fw pi-trash',
          styleClass: 'commonButtons',
          command: () => {
            this.delete();
          },
        }
      ];
    }
  }

  getTurno(id: any) {
    const record = this.turnos.find((y: any) => y.value == id);
    return record;
  }

  getRangoHabilitacion(id: any) {
    const record = this.rangoHabilitacion.find((y: any) => y.value == id);
    return record;
  }

  getCentroMedico(id: any) {
    console.log('id', id)
    const record = this.centrosMedicos.find((y: any) => y.id == id);
    console.log('record', record);
    return record;
  }

  getDiasAtencionTexto(diasAtencion: number[]): string {
    if (!diasAtencion || diasAtencion.length === 0) return '';
    return diasAtencion
      .map(dia => this.diasSemana[dia] || '')
      .filter(dia => dia !== '')
      .join(', ');
  }
}
