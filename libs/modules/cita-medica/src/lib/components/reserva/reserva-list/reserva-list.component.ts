import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { ConsultorioHorarioService, ReporteService, ReservasService } from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { CentroMedicoService, ConsultorioService } from '@pgr-cns/services/vigencia';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { LocalStorageService, MenubarService, SweetalertService, UbicacionService } from '@pgr-cns/shared/components';
import { MenuItem, MessageService, ConfirmationService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-reserva-list',
  templateUrl: './reserva-list.component.html',
  styleUrls: ['./reserva-list.component.scss'],
})
export class ReservaListComponent implements OnInit {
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
  regionales: any = [];
  regionalSelected: any;
  centrosMedicos: any = [];
  centroMedicoSelected: any;
  consultorios: any = [];
  consultorioSelected: any;
  consultorioHorariosByCentroMedico: any = [];
  medicos: any = [];
  medicoSelected: any;
  idsConsultorios: any = [];
  openForm = false;
  dataForm: any;
  date: Date = new Date();
  params: any;
  pdf: any;
  fullSideBar = false;
  fileBlob: any;
  openFormTras = false;
  dataFormTras: any;

  horarios: any;
  diasSemana: string[] = ['DOM', 'LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB'];
  openFormBusqueda = false;
  openFormVerifyVigencia = false;
  dataReserva: any;

  constructor(
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private ubicacionService: UbicacionService,
    private centroMedicoService: CentroMedicoService,
    private consultorioService: ConsultorioService,
    private consultorioHorarioService: ConsultorioHorarioService,
    private sweetAlertService: SweetalertService,
    private reservasService: ReservasService,
    private datePipe: DatePipe,
    private localStorage: LocalStorageService,
    private menuBarService: MenubarService,
    private reporteService: ReporteService
  ) {
  }

  ngOnInit(): void {
    const keyParam = 'Lista de Programaciones';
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

  onChangeRegional() {
    this.consultorioSelected = 0;
    this.centroMedicoSelected = 0;
    this.getCentrosMedicos();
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
      this.getConsultorios();
    }
  }

  onChangeCentroMedico() {
    this.changeStateMenu(true);
    this.consultorioSelected = 0;
    this.getConsultorios();
  }

  async getConsultorios() {
    this.consultorioHorariosByCentroMedico = await lastValueFrom(this.consultorioHorarioService.
      getByCentroMedico({ centroMedicoId: this.centroMedicoSelected }));
    if (this.consultorioHorariosByCentroMedico.length > 0) {
      this.idsConsultorios = this.consultorioHorariosByCentroMedico.map((x: any) => { return x.consultorioId });
      this.consultorios = await lastValueFrom(
        this.consultorioService.getByIds({ ids: this.idsConsultorios }));
      this.consultorioSelected = this.consultorios.length == 1 ? this.consultorios[0].id : 0;
      if (this.consultorioSelected > 0) {
        this.getMedicos();
      }
    }
  }

  onChangeConsultorio() {
    this.medicos = []
    this.getMedicos();
  }

  async getMedicos() {
    const data = {
      consultorioId: this.consultorioSelected,
      fecha: this.datePipe.transform(this.date, 'yyyy-MM-dd')
    };
    this.medicos = await lastValueFrom(this.consultorioHorarioService.getMedicosByConsultorio(data));
    if (this.medicos.length > 0) {
      this.medicoSelected = this.medicos.length == 1 ? this.medicos[0].id : 0;
      if (this.medicoSelected) {
        this.onChangeMedico();
      }
    }
  }

  onChangeMedico() {
    this.getConsultorioHorarios();
    this.getData();
  }

  onSelectCalendar(event: any) {
    this.getConsultorioHorarios();
    this.getMedicos();
    if (this.date && this.consultorioSelected) {
      this.getData();
    }
  }

  onCloseCalendar() {
    if (!this.date && this.consultorioSelected) {
      this.sweetAlertService.showMessageCallback(
        'Error',
        'Debe seleccionar una fecha correcta',
        'error',
        5000
      );
    }
  }

  async getConsultorioHorarios() {
    const data = {
      consultorioId: this.consultorioSelected,
      medicoUsuarioId: this.medicoSelected,
      fecha: this.datePipe.transform(this.date, 'yyyy-MM-dd')
    };
    this.horarios = await lastValueFrom(this.consultorioHorarioService.getHorarios(data));
  }

  getData() {
    const filter = {
      consultorioId: this.consultorioSelected,
      medicoUsuarioId: this.medicoSelected,
      fechaReserva: this.datePipe.transform(this.date, 'yyyy-MM-dd'),
    };
    this.loadingGrid = true;
    this.reservasService.getByConsultorioMedico(filter).subscribe((response) => {
      this.items = response;
      this.loadingGrid = false;
    });
  }

  delete() {
    this.confirmationService.confirm({
      message: `¿Desea Anular la reserva de ${this.dataForm.hora.inicioDetalle} - ${this.dataForm.hora.finDetalle}?`,
      header: 'Confirmar Anulación',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => {
        this.reservasService.delete(this.dataForm.id).subscribe((response) => {
          this.getData();
          this.changeStateMenu(true);
          this.dataForm = undefined;
          this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Se anulo correctamente la reserva' });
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

  onRowUnselect(event: any) {
    this.changeStateMenu(true);
  }

  closeForm() {
    this.showForm = false;
    this.blockGrid = false;
  }

  changeStateMenu(value: boolean) {
    if (value) {
      if (this.centroMedicoSelected > 0) {
        this.menuTable = [
          {
            label: 'Buscar',
            icon: 'pi pi-fw pi-search',
            styleClass: 'commonButtons',
            command: () => {
              this.openFormBusqueda = true;
            },
          }];
      }

      this.menuTable = [...this.menuTable,
      {
        label: 'Traspasos',
        icon: 'pi pi-fw pi-clone',
        styleClass: 'commonButtons',
        command: () => {
          this.openFormTras = true;
        },
      },
      {
        label: 'Detalle Programaciones',
        icon: 'pi pi-fw pi-print',
        styleClass: 'commonButtons',
        command: () => {
          this.printReservas();
        },
      },
      {
        label: 'Adicionales',
        icon: 'pi pi-fw pi-print',
        styleClass: 'commonButtons',
        command: () => {
          this.printReservas(true);
        },
      }
      ];
    } else {
      const fecha = this.datePipe.transform(Date.parse(this.selectedItem.fechaReserva), 'yyyy-MM-dd');
      const fechaReserva = Date.parse(`${fecha} ${this.selectedItem.hora?.inicioDetalle}`);
      if (this.centroMedicoSelected > 0) {
        this.menuTable = [
          {
            label: 'Buscar',
            icon: 'pi pi-fw pi-search',
            styleClass: 'commonButtons',
            command: () => {
              this.openFormBusqueda = true;
            },
          }];
      }

      this.menuTable = [...this.menuTable,
      {
        label: 'Re-Imprimir',
        icon: 'pi pi-fw pi-file',
        command: () => {
          this.print(this.selectedItem);
        },
      }
      ];
      if (this.selectedItem?.estadoReservaId == 1 || this.selectedItem?.estadoReservaId == 2 && new Date(fechaReserva) > new Date()) {
        this.menuTable = [...this.menuTable,
        {
          label: 'Editar',
          icon: 'pi pi-fw pi-pencil',
          styleClass: 'commonButtons',
          command: () => {
            this.dataForm = this.selectedItem;
            this.openForm = true;
          },
        },
        {
          label: 'Anular',
          icon: 'pi pi-fw pi-trash',
          styleClass: 'commonButtons',
          command: () => {
            this.delete();
          },
        }]
      }
      if (this.selectedItem?.estadoReservaId == 1) {
        this.menuTable = [...this.menuTable,
        {
          label: 'Confirmar Reserva',
          icon: 'pi pi-fw pi-check',
          styleClass: 'commonButtons',
          command: () => {
            const asegDesc = `${this.selectedItem.asegurado?.nombres} ${this.selectedItem.asegurado?.paterno} ${this.selectedItem.asegurado?.materno}`;
            this.confirmationService.confirm({
              message: `¿Desea confirmar la reserva de horas [${this.dataForm.hora.inicioDetalle} - ${this.dataForm.hora.finDetalle}] del asegurado(a) ${asegDesc}?`,
              header: 'Confirmación de Reserva',
              icon: 'pi pi-info-circle',
              acceptLabel: 'Si',
              accept: () => {
                const data = {
                  estadoReservaId: 2,
                  ubicacionRegionalId: this.regionalSelected,
                };
                this.reservasService.putEstado(this.selectedItem.id, data).subscribe({
                  next: (x: any) => {
                    this.messageService.add({
                      severity: 'success',
                      summary: '¡Confirmación exitoso!',
                      detail: 'Se confirmo correctamente',
                    });
                    this.getData();
                  },
                  error: () => {
                    this.dataForm.enable();
                    this.messageService.add({
                      severity: 'warn',
                      summary: 'Error',
                      detail: 'No se pudo confirmar la reserva',
                    });
                  },
                  complete: () => {
                    // this.dataForm.enable();
                  },
                });
              },
              rejectLabel: 'No',
              reject: () => {
                //
              },
            });
          },
        }];
      }
      this.menuTable = [...this.menuTable,
      {
        label: 'Traspasos',
        icon: 'pi pi-fw pi-clone',
        styleClass: 'commonButtons',
        command: () => {
          this.openFormTras = true;
        },
      },
      {
        label: 'Detalle Programaciones',
        icon: 'pi pi-fw pi-print',
        styleClass: 'commonButtons',
        command: () => {
          this.printReservas();
        },
      },
      {
        label: 'Adicionales',
        icon: 'pi pi-fw pi-print',
        styleClass: 'commonButtons',
        command: () => {
          this.printReservas(true);
        },
      }
      ]
    }
  }

  handleCloseForm($event: boolean) {
    this.openForm = $event;
    if ($event) {
      this.openForm = false;
    }
    this.getData();
  }


  handleSaveSucces($event: boolean) {
    if ($event) {
      this.getData();
    }
  }

  handleCloseFormTraspaso($event: boolean) {
    this.openFormTras = $event;
    if ($event) {
      this.openFormTras = false;
      this.getData();
    }
  }

  async printReservas(isAdicional: boolean = false) {
    const regional: any = this.regionales.find((x: any) => x.id == this.regionalSelected);
    const centro: any = this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected);
    const consultorio: any = this.consultorios.find((x: any) => x.id == this.consultorioSelected);
    const medico: any = this.medicos.find((x: any) => x.id == this.medicoSelected);
    const fecha: any = this.datePipe.transform(this.date, 'yyyy-MM-dd');
    const centroMedico = this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected);
    const consultorioMedico = {
      consultorioId: this.consultorioSelected,
      medicoUsuarioId: this.medicoSelected,
    };
    if (centroMedico?.nivelAtencionId == 1) {
      const blob = await this.reporteService
        .printReservasPrimerNivel(consultorioMedico, fecha, regional.descripcion, centro.descripcion, consultorio.descripcion, medico?.nombres, isAdicional, this.centroMedicoSelected);
      if (blob) {
        this.fileBlob = blob;
        this.pdf = {
          url: URL.createObjectURL(this.fileBlob),
          blob: this.fileBlob,
        };
        this.fullSideBar = true;
      }
    }
    else {
      const blob = await this.reporteService
        .printReservas(consultorioMedico, fecha, regional.descripcion, centro.descripcion, consultorio.descripcion, medico?.nombres, isAdicional);
      if (blob) {
        this.fileBlob = blob;
        this.pdf = {
          url: URL.createObjectURL(this.fileBlob),
          blob: this.fileBlob,
        };
        this.fullSideBar = true;
      }
    }
  }

  changeColor($event: any) {
    //
  }

  getTipoReserva(tipoReserva: number) {
    switch (tipoReserva) {
      case 1: return "";
      case 2: return "";
      case 3: return "Reconsulta";
      case 4: return "Transferencia";
      case 5: return "Transferencia AVC-08";
      case 6: return "Reprogramación";
      case 7: return "Referencia";
      case 8: return "Traspaso";
      case 9: return "Adicional";
      default: return "";
    }
  }

  print(data: any) {
    this.reporteService.print(data);
  }

  getDiasMarcados(diasAtencion: any): string {
    if (!diasAtencion) return '';
    let diasArray: number[] = [];
    if (typeof diasAtencion === 'string') {
      try {
        diasArray = JSON.parse(diasAtencion);
      } catch {
        return '';
      }
    } else {
      diasArray = diasAtencion;
    }
    if (!Array.isArray(diasArray) || diasArray.length === 0) return '';

    diasArray = diasArray.slice().sort((a, b) => a - b);
    return diasArray
      .filter((d) => d >= 0 && d < this.diasSemana.length)
      .map((d) => this.diasSemana[d])
      .join('-');
  }

  handleCloseBusquedaReservas($event: boolean) {
    this.openFormBusqueda = $event;
    if ($event) {
      this.openFormBusqueda = false;
    }
  }

  viewDataVigencia(res: any) {
    this.dataReserva = res;
    this.openFormVerifyVigencia = true;
  }

  handleCloseVerify($event: boolean) {
    this.openFormVerifyVigencia = $event;
    if ($event) {
      this.openFormVerifyVigencia = false;
    }
  }
}
