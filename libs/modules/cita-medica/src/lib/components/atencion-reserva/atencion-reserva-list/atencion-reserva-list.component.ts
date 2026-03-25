import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AuthService } from '@pgr-cns/modules/usuario';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AseguradosService, ConsultorioHorarioService, KardexService, RehabilitacionService, ReporteService, ReservasService } from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AdscripcionService, CentroMedicoService, ConsultorioService } from '@pgr-cns/services/vigencia';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { LocalStorageService, MenubarService, SweetalertService, UbicacionService } from '@pgr-cns/shared/components';
import { ConfirmationService, MenuItem, MessageService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-atencion-reserva-list',
  templateUrl: './atencion-reserva-list.component.html',
  styleUrls: ['./atencion-reserva-list.component.scss'],
})
export class AtencionReservaListComponent implements OnInit {
  data: any;
  items: any[] = [];
  total = 0;
  rows = 10;
  date: Date = new Date();
  dateAdicional: Date = new Date();
  regional: any;
  regionalId = 0;
  centrosMedicos: any = [];
  centroMedicoSelected: any;
  centroMedico: any;
  consultorios: any = [];
  consultorioSelected: any;
  medico: any;
  params: any;
  loadingGrid = false;
  openForm = false;
  dataForm: any;
  menuTable: MenuItem[] = [];
  search = '';
  selectedItem: any;
  showForm = false;
  user: any;
  consultorioHorarios: any = [];
  fichasAdicionales: any = [];

  openFormAdicional = false;
  consultorioHorarioSelected: any;
  fichasAdicionalesDisponibles = 0;
  cantidadFichasAdicionales = 1;
  openFormBusqueda = false;
  medicoUsuario: any;

  pdf: any;
  fullSideBar = false;
  fileBlob: any;
  openFormRepro = false;
  dataRepro: any;
  dataReproPer: any;

  openFormNuevaProgramacion = false;

  observacion = '';
  isEdit = false;
  isReconsulta = false;
  openFormReconsulta = false;

  estados = [{ value: 2, label: 'Validado' }, { value: 3, label: 'Atendido' }, { value: 4, label: 'No Atendido' }];
  estadosCopy = this.estados;
  estadoSelected = null;

  imageToShow: any;
  img = false;

  openFormReprogramacion = false;
  dataReprogramacion: any;

  listaReservas: any = [];
  listaReservasCopy: any = [];

  asegurado: any;

  horarios: any;
  diasSemana: string[] = ['DOM', 'LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB'];
  consultorio: any;

  openFormReha = false;
  dataReha: any;
  openFormReproReha = false;
  dataReproReha: any;
  openFormBusquedaRehabilitacion = false;
  dataBusquedaRehabilitacion: any;
  openFormNuevaProgramacionReha = false;
  openFormReprogramacionReha = false;

  constructor(
    private ubicacionService: UbicacionService,
    private centroMedicoService: CentroMedicoService,
    private consultorioService: ConsultorioService,
    private reservasService: ReservasService,
    private sweetAlertService: SweetalertService,
    private localStorage: LocalStorageService,
    private menuBarService: MenubarService,
    private datePipe: DatePipe,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
    private authService: AuthService,
    private consultorioHorarioService: ConsultorioHorarioService,
    private pipe: DatePipe,
    private reporteService: ReporteService,
    private kardexService: KardexService,
    private adscripcionService: AdscripcionService,
    private aseguradosService: AseguradosService,
    private sanitizer: DomSanitizer,
    private rehabilitacionService: RehabilitacionService,
  ) { }

  ngOnInit(): void {
    this.user = this.authService.identityClaims;
    const keyParam = 'Atención Medica';
    this.params = this.localStorage.getKey(keyParam);
    this.params = this.params ? JSON.parse(this.params) : null;
    if (this.params) {
      const regionales = this.params.data.find(
        (item: any) => item.nombre == 'regional'
      );
      if (regionales) {
        this.regionalId = Number(regionales.valores[0].valor);
        this.getRegional();
      }
    }
    this.menuTable = [...this.menuTable,
    {
      label: 'Imprimir', icon: 'pi pi-fw pi-print', styleClass: 'commonButtons',
      command: () => {
        this.printReservas();
      },
    },
    {
      label: 'Buscar', icon: 'pi pi-fw pi-search', styleClass: 'commonButtons',
      command: () => {
        this.openFormBusqueda = true;
      },
    }];
  }

  async getRegional() {
    this.regional = await lastValueFrom(
      this.ubicacionService.getById(this.regionalId)
    );
    if (this.regional) {
      this.getCentrosMedicos();
    }
  }

  async getCentrosMedicos() {
    this.centrosMedicos = await lastValueFrom(
      this.centroMedicoService.getAll({
        ubicacionRegionalId: this.regionalId,
      })
    );
    this.centrosMedicos = this.menuBarService.hideOptions(
      'centroMedico',
      this.centrosMedicos,
      'id',
      this.params,
      null
    );
    this.centroMedicoSelected =
      this.centrosMedicos.length > 1 ? 0 : this.centrosMedicos[0].id;
    if (this.centroMedicoSelected > 0) {
      this.getConsultorios();
    }
  }

  onChangeCentroMedico() {
    this.consultorios = [];
    this.consultorioSelected = 0;
    this.getConsultorios();
  }

  async getConsultorios() {
    this.consultorios = await lastValueFrom(this.consultorioService.getAll({ centroMedicoId: this.centroMedicoSelected }));
    const consultorioIds = await lastValueFrom(this.consultorioHorarioService.getConsultoriosByMedico({
      centroMedicoId: this.centroMedicoSelected,
      medicoUsuarioId: this.user?.sub
    }));
    this.consultorios = this.consultorios.filter((c: any) => consultorioIds.includes(c.id));
    this.consultorioSelected =
      this.consultorios.length > 1 ? 0 : this.consultorios[0].id;
    if (this.consultorioSelected > 0) {
      this.changeStateMenu(true);
      this.getListaReservas();
      this.getHorarios();
    }
  }

  onChangeConsultorio() {
    this.consultorio = this.consultorios.find((x: any) => x.id == this.consultorioSelected);
    this.getHorarios();
    if (this.consultorio.tipoConsultorioId == 6) {
      this.getReservasRehabilitacion();
    } else {
      this.getListaReservas();
    }
  }

  async getHorarios() {
    const data = {
      consultorioId: this.consultorioSelected,
      medicoUsuarioId: this.user?.sub,
      fecha: this.pipe.transform(this.date, 'yyyy-MM-dd')
    };
    this.horarios = await lastValueFrom(this.consultorioHorarioService.getHorarios(data));
  }

  async getListaReservas() {
    this.selectedItem = null;
    this.listaReservasCopy = this.listaReservas = await lastValueFrom(this.kardexService.getReservasByConsultorioMedico({
      consultorioId: this.consultorioSelected,
      medicoUsuarioId: this.user.sub,
      fechaReserva: this.pipe.transform(this.date, 'yyyy-MM-dd')
    }));
    if (this.listaReservasCopy.length > 0) {
      const idsGrupo = this.listaReservasCopy.map((x: any) => { return x.grupoFamiliarId });
      const listAdscripcion = await lastValueFrom(this.adscripcionService.getByIdsGrupo({ grupoIds: idsGrupo }));
      if (listAdscripcion.length > 0) {
        this.listaReservasCopy = this.listaReservas = this.listaReservasCopy.map((x: any) => {
          x.adscripcion = listAdscripcion.find((y: any) => y.grupoFamiliarId == x.grupoFamiliarId);
          return x;
        });
      }
    }
    this.changeStateMenu(true);
  }

  getReservasRehabilitacion() {
    this.selectedItem = null;
    this.listaReservasCopy = this.listaReservas =
      this.rehabilitacionService.getReservasMedicoDate({
        consultorioId: this.consultorioSelected,
        medicoUsuarioId: this.user.sub,
        fechaReserva: this.pipe.transform(this.date, 'yyyy-MM-dd')
      }).subscribe({
        next: async (res: any) => {
          this.listaReservasCopy = this.listaReservas = res;
        }
      });
    this.changeStateMenu(true);
  }

  onSelectCalendar(event: any) {
    if (this.date && this.consultorioSelected) {
      this.getHorarios();
      if (this.consultorio?.tipoConsultorioId != 6) {
        this.getListaReservas();
      }
      else {
        this.getReservasRehabilitacion();
      }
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
  async onRowSelect(event: any) {
    this.asegurado = null;
    this.imageToShow = null;
    this.img = false;
    this.estados = this.estadosCopy;
    if (this.selectedItem?.estadoReservaId < 3) {
      this.estados = this.estadosCopy.filter(estado => estado.value !== this.selectedItem?.estadoReservaId);
    }
    this.estadoSelected = this.selectedItem?.estadoReservaId < 3 ? null : this.selectedItem?.estadoReservaId;
    this.isEdit = this.selectedItem?.estadoReservaId > 2;

    this.showForm = false;
    // this.changeStateMenu(false);
    const centro = this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected);
    const cons = this.consultorios.find((x: any) => x.id == this.consultorioSelected);
    this.dataReproPer = {
      centroMedicoId: centro.id,
      consultorioId: cons.id,
      medicoUsuarioId: this.user?.sub,
      fechaReserva: this.pipe.transform(this.date, 'yyyy-MM-dd')
    };
    this.openForm = true;
    this.dataForm = event.data;
    this.asegurado = this.dataForm.asegurado;
    if (this.asegurado) {
      this.getImagenAsegurado();
    }
  }

  async detailReserva(data: any) {
    this.asegurado = null;
    this.imageToShow = null;
    this.img = false;
    this.estados = this.estadosCopy;
    if (data?.estadoReservaId < 3) {
      this.estados = this.estadosCopy.filter(estado => estado.value !== data?.estadoReservaId);
    }
    this.estadoSelected = data?.estadoReservaId < 3 ? null : data?.estadoReservaId;
    this.isEdit = data?.estadoReservaId > 2;
    this.showForm = false;
    // this.changeStateMenu(false);
    const centro = this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected);
    const cons = this.consultorios.find((x: any) => x.id == this.consultorioSelected);
    this.dataReproPer = {
      centroMedicoId: centro.id,
      consultorioId: cons.id,
      medicoUsuarioId: this.user?.sub,
      fechaReserva: this.pipe.transform(this.date, 'yyyy-MM-dd')
    };
    this.openFormReha = true;
    this.dataReha = data;
    this.asegurado = await lastValueFrom(this.aseguradosService.getEstadoMora({ aseguradoId: this.dataReha?.aseguradoId }));
    if (this.asegurado) {
      this.dataReha.codigo = `${this.asegurado.matriculaTitular}-${this.asegurado.codigo}`;
      this.getImagenAsegurado();
    }
  }

  async getImagenAsegurado() {
    const img = await lastValueFrom(this.aseguradosService.getImagenAsegurado({ aseguradoId: this.asegurado?.aseguradoId }));

    if (img?.imagen.length && img?.imagen != "Sin Fotografia") {
      this.asegurado.imagen = img?.imagen;
      this.createImageFromBlob();
    }
  }

  createImageFromBlob() {
    if (this.asegurado.imagen.length && this.asegurado.imagen != "Sin Fotografia") {
      const objectURL = 'data:image/png;base64,' + this.asegurado.imagen
      this.imageToShow = this.sanitizer.bypassSecurityTrustUrl(objectURL);
      this.img = true;
    } else {
      this.img = false;
    }
  }

  onRowUnselect() {
    this.imageToShow = null;
    this.img = false;
    this.changeStateMenu(true);
  }

  delete(item: any) {
    this.confirmationService.confirm({
      message: `¿Desea eliminar la ficha N° ${item.hora?.numero} del paciente ${item.asegurado?.nombres} ${item.asegurado?.paterno} ${item.asegurado?.materno} ? `,
      header: 'Confirmar Eliminación',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => {
        this.reservasService.delete(item.id).subscribe((response) => {
          this.getListaReservas();
          this.changeStateMenu(true);
          this.dataForm = undefined;
          this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Se borró correctamente la confirmación' });
          return response;
        });
      },
      rejectLabel: 'No',
      reject: () => { return; },
    });
  }

  changeStateMenu(value: boolean) {
    let cantFichasAdicionales = 0;
    this.consultorioHorarios.map((x: any) => { cantFichasAdicionales += x.horario?.numeroFichasAdicionales; });
    if (this.consultorioSelected) {
      this.menuTable = [{
        label: 'Ficha Adicional',
        icon: 'pi pi-fw pi-plus-circle',
        styleClass: 'commonButtons',
        command: () => {
          this.cantidadFichasAdicionales = 1;
          this.dateAdicional = new Date();
          this.openFormAdicional = true;
          this.medicoUsuario = { consultorioId: this.consultorioSelected, medicoUsuarioId: this.user?.sub };
        },
      },];
    } else {
      this.menuTable = [];
    }
    if (!value) {
      this.menuTable = [...this.menuTable,
      {
        // label: 'Ver', icon: 'pi pi-fw pi-eye', styleClass: 'commonButtons',
        // command: () => {
        //   const centro = this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected);
        //   const cons = this.consultorios.find((x: any) => x.id == this.consultorioSelected);
        //   this.dataReproPer = {
        //     centroMedicoId: centro.id,
        //     consultorioId: cons.id,
        //     medicoUsuarioId: this.user?.sub,
        //     fechaReserva: this.pipe.transform(this.date, 'yyyy-MM-dd')
        //   };
        //   this.openForm = true;
        // },
      },
      ];
      if (this.selectedItem?.estadoReservaId < 3 && (this.selectedItem?.tipoReserva == 3 || this.selectedItem?.tipoReserva == 4 || this.selectedItem?.tipoReserva == 10 || this.selectedItem?.tipoReserva == 12)) {
        this.menuTable = [...this.menuTable,
        {
          label: 'Eliminar', icon: 'pi pi-fw pi-trash', styleClass: 'commonButtons',
          command: () => {
            this.delete(this.selectedItem);
          },
        },
        ];
      }
    }
    this.menuTable = [...this.menuTable,
    {
      label: 'Imprimir', icon: 'pi pi-fw pi-print', styleClass: 'commonButtons',
      command: () => {
        this.printReservas();
      },
    },
    {
      label: 'Buscar', icon: 'pi pi-fw pi-search', styleClass: 'commonButtons',
      command: () => {
        if (this.consultorio.tipoConsultorioId != 6) {
          this.openFormBusqueda = true;
        }
        else {
          this.dataBusquedaRehabilitacion = {
            regional: this.regional?.descripcion,
            centroMedicoId: this.centroMedicoSelected,
            centroMedico: this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected)?.descripcion,
            consultorioId: this.consultorioSelected,
            consultorio: this.consultorios.find((x: any) => x.id == this.consultorioSelected)?.descripcion,
            medicoUsuario: this.user?.name,
            medicoUsuarioId: this.user.sub
          };
          this.openFormBusquedaRehabilitacion = true;
        }
      },
    }]
    if (this.consultorio?.tipoConsultorioId != 6) {
      const res = this.listaReservas.filter((x: any) => x.estadoReservaId < 3);
      if (this.consultorioSelected && res.length > 0) {
        this.menuTable = [...this.menuTable, {
          label: 'Reprogramar', icon: 'pi pi-fw pi-clock', styleClass: 'commonButtons',
          command: () => {
            const centro = this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected);
            const cons = this.consultorios.find((x: any) => x.id == this.consultorioSelected);
            this.dataRepro = {
              centroMedicoId: centro.id,
              consultorioId: cons.id,
              medicoUsuarioId: this.user?.sub,
              fechaReserva: this.pipe.transform(this.date, 'yyyy-MM-dd')
            };
            this.openFormRepro = true;
          }
        },];
      }
    }

    if (this.consultorio?.tipoConsultorioId == 6) {
      this.menuTable = [...this.menuTable, {
        label: 'Reprogramar', icon: 'pi pi-fw pi-clock', styleClass: 'commonButtons',
        command: () => {
          const centro = this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected);
          const cons = this.consultorios.find((x: any) => x.id == this.consultorioSelected);
          this.dataRepro = {
            centroMedicoId: centro.id,
            consultorioId: cons.id,
            medicoUsuarioId: this.user?.sub,
            fechaReserva: this.pipe.transform(this.date, 'yyyy-MM-dd')
          };
          this.openFormReprogramacionReha = true;
        }
      },];
    }

    const cons = this.consultorios.find((x: any) => x.id == this.consultorioSelected);
    if (cons?.tipoConsultorioId == 2 || cons?.tipoConsultorioId == 3 || cons?.tipoConsultorioId == 4 || cons?.tipoConsultorioId == 5) {
      this.menuTable = [...this.menuTable, {
        label: 'Nueva programación', icon: 'pi pi-fw pi-calendar-plus', styleClass: 'commonButtons',
        command: () => {
          const centro = this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected);
          const cons = this.consultorios.find((x: any) => x.id == this.consultorioSelected);
          this.dataRepro = {
            centroMedicoId: centro.id,
            consultorioId: cons.id,
            medicoUsuarioId: this.user?.sub,
            fechaReserva: this.pipe.transform(this.date, 'yyyy-MM-dd'),
            nivelAtencionId: centro.nivelAtencionId
          };
          this.openFormNuevaProgramacion = true;
        }
      },];
    }

    if (cons?.tipoConsultorioId == 6) {
      this.menuTable = [...this.menuTable, {
        label: 'Nueva programación', icon: 'pi pi-fw pi-calendar-plus', styleClass: 'commonButtons',
        command: () => {
          const centro = this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected);
          const cons = this.consultorios.find((x: any) => x.id == this.consultorioSelected);
          this.dataRepro = {
            centroMedicoId: centro.id,
            consultorioId: cons.id,
            medicoUsuarioId: this.user?.sub,
            nombres: this.user?.name,
            fechaReserva: this.pipe.transform(this.date, 'yyyy-MM-dd'),
            nivelAtencionId: centro.nivelAtencionId,
            consultorio: cons.descripcion,
            tipoConsultorioId: cons.tipoConsultorioId,
            centroMedico: centro?.descripcion || '',
            regional: this.regional?.descripcion || ''
          };
          this.openFormNuevaProgramacionReha = true;
        }
      },];
    }
  }

  handleCloseForm($event: boolean) {
    this.openForm = $event;
    this.dataReproPer = null;
    if ($event) {
      this.openForm = false;
      this.getListaReservas();
    }
  }

  getTipoReserva(tipoReserva: number) {
    switch (tipoReserva) {
      case 1:
      case 2: return "Vigencia";
      // case 1: return "";
      // case 2: return "";
      case 3: return "Reconsulta";
      case 4: return "Transferencia";
      case 5: return "Transferencia AVC-08";
      case 6: return "Reprogramación";
      case 7: return "Referencia";
      case 8: return "Traspaso";
      case 9: return "Adicional";
      case 10: return "Alta de Internación";
      case 11: return "Control";
      default: return "";
    }
  }

  closeAdicional($event: any) {
    this.openFormAdicional = $event;
    if ($event) {
      this.openFormAdicional = false;
    }
  }

  handleCloseBusquedaReservas($event: boolean) {
    this.openFormBusqueda = $event;
    if ($event) {
      this.openFormBusqueda = false;
    }
  }

  async printReservas() {
    const cons = this.consultorios.find((x: any) => x.id == this.consultorioSelected);
    cons.consultorioId = cons.id;
    cons.consultorio = cons.descripcion;
    cons.medicoUsuarioId = this.user?.sub;
    cons.nombres = this.user?.name;
    const centro = this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected);
    const fecha: any = this.pipe.transform(this.date, 'yyyy-MM-dd');
    const blob = await this.reporteService
      .printReservasAtendidas(fecha, this.regional.descripcion, centro.descripcion, cons);
    if (blob) {
      this.fileBlob = blob;
      this.pdf = {
        url: URL.createObjectURL(this.fileBlob),
        blob: this.fileBlob,
      };
      this.fullSideBar = true;
    }
  }

  handleCloseReprogramacion($event: boolean) {
    this.openFormRepro = $event;
    if ($event) {
      this.openFormRepro = false;
      this.getListaReservas();
    }
  }

  handleCloseReprogramacionRehabilitacion($event: boolean) {
    this.openFormReprogramacionReha = $event;
    if ($event) {
      this.openFormReprogramacionReha = false;
      this.getReservasRehabilitacion();
    }
  }

  handleCloseNuevaProgramacion($event: boolean) {
    this.openFormNuevaProgramacion = $event;
    if ($event) {
      this.openFormNuevaProgramacion = false;
      this.getListaReservas();
    }
  }

  handleCloseNuevaProgramacionRehabilitacion($event: boolean) {
    this.openFormNuevaProgramacionReha = $event;
    if ($event) {
      this.openFormNuevaProgramacionReha = false;
      this.getReservasRehabilitacion();
    }
  }


  deleteReserva(res: any) {
    this.confirmationService.confirm({
      message: `¿Desea eliminar la ficha N° ${res.hora?.numero} del paciente ${res.asegurado?.nombres} ${res.asegurado?.paterno} ${res.asegurado?.materno} ? `,
      header: 'Confirmar Eliminación',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => {
        this.reservasService.delete(res.id).subscribe((response) => {
          this.closeDetailReserva();
          this.getListaReservas();
          this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Se elimino la reserva ' });
          return response;
        });
      },
      rejectLabel: 'No',
      reject: () => { return; },
    });
  }

  closeDetailReserva() {
    this.openForm = this.openFormReha = false;
    this.selectedItem = this.dataReha = null;
  }

  reprogramar(reserva: any) {
    const centro = this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected);
    const cons = this.consultorios.find((x: any) => x.id == this.consultorioSelected);
    this.dataReprogramacion =
    {
      centroMedicoId: centro.id,
      consultorioId: cons.id,
      medicoUsuarioId: this.user?.sub,
      fechaReserva: this.pipe.transform(this.date, 'yyyy-MM-dd'),
      reserva: reserva,
      imagen: this.imageToShow,
      viewImg: this.img
    };
    this.openFormReprogramacion = true;
  }

  reconsulta() {
    this.consultorioHorarioSelected = {
      centroMedicoId: this.centroMedicoSelected,
      consultorioId: this.consultorioSelected,
      medicoUsuarioId: this.user?.sub,
    };
    this.openFormReconsulta = true;
  }

  editEstado() {
    this.estados = this.estadosCopy.filter(estado => estado.value !== this.selectedItem?.estadoReservaId);
    this.estadoSelected = null;
    this.isEdit = false;
  }

  saveData(res: any) {
    if (!this.estadoSelected) {
      this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'Seleccione un estado', });
      return;
    }
    const data = {
      id: this.selectedItem?.id,
      estadoReservaId: this.estadoSelected,
      observaciones: this.observacion
    };
    this.reservasService.putEstadoObservacion(data).subscribe({
      next: () => {
        // if (this.estadoSelected == 3) {
        //   this.confirmationService.confirm({
        //     header: 'Información',
        //     message: `El paciente requiere la impresión de justificatión por atención médica?`,
        //     icon: 'pi pi-info-circle',
        //     acceptLabel: 'Si',
        //     accept: () => {
        //       this.generateCertificado(res, true);
        //     },
        //     rejectLabel: 'No',
        //     reject: () => {
        //       this.closeDetailReserva();
        //     },
        //   });
        // } else {
        //   this.closeDetailReserva();
        // }
        this.closeDetailReserva();
        this.messageService.add({ severity: 'success', summary: '¡Registro exitoso!', detail: 'Se edito correctamente', });
        res.estadoReservaId = this.estadoSelected;
        res.observaciones = this.observacion;
      },
      error: () => {
        this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'No se pudo editar el registro', });
      },
      complete: () => {
        this.getListaReservas();
        return;
      },
    });
  }

  saveDataRehabilitacion(res: any) {
    if (!this.estadoSelected) {
      this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'Seleccione un estado', });
      return;
    }
    const data = {
      id: this.dataReha?.reservaId,
      estadoReservaId: this.estadoSelected,
      observaciones: this.observacion
    };
    this.reservasService.putEstadoObservacion(data).subscribe({
      next: () => {
        this.closeDetailReserva();
        this.messageService.add({ severity: 'success', summary: '¡Registro exitoso!', detail: 'Se edito correctamente', });
        res.estadoReservaId = this.estadoSelected;
        res.observaciones = this.observacion;
      },
      error: () => {
        this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'No se pudo editar el registro', });
      },
      complete: () => {
        this.getReservasRehabilitacion();
        return;
      },
    });
  }

  handleCloseReprogramacionRes($event: boolean) {
    this.openFormReprogramacion = $event;
    if ($event) {
      this.closeDetailReserva();
      this.openFormReprogramacion = false;
      this.getListaReservas();
    }
  }

  handleCloseFormReconsulta($event: boolean) {
    this.openFormReconsulta = $event;
    if ($event) {
      this.openFormReconsulta = false;
      this.closeDetailReserva();
      this.getListaReservas();
    }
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


  reprogramarRehabilitacion(res: any) {
    this.rehabilitacionService.getDetail({ reservaId: res.reservaId, rehabilitacionId: res.rehabilitacionId }).subscribe((resp: any) => {
      this.dataReproReha = resp;
      const centro = this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected);
      const cons = this.consultorios.find((x: any) => x.id == this.consultorioSelected);
      this.dataReproReha.centroMedico = centro.descripcion;
      this.dataReproReha.consultorio = cons.descripcion;
      this.dataReproReha.reservaId = res.reservaId;

      // this.dataReproReha.medico = this.consultorioHorario.nombres;
      this.openFormReproReha = true;
    });
  }

  handleCloseDetalleRehabilitacion($event: boolean) {
    this.openFormReproReha = $event;
    if ($event) {
      this.openFormReproReha = false;
      this.getReservasRehabilitacion();
    }
  }

  handleCloseBusquedaReservasRehabilitacion($event: boolean) {
    this.openFormBusquedaRehabilitacion = $event;
    if ($event) {
      this.openFormBusquedaRehabilitacion = false;
      this.getReservasRehabilitacion();
    }
  }

  async generateCertificado(data: any, generateMedico?: boolean) {
    const dataRepo = {
      asegurado: data.asegurado.nombres + ' ' + (data.asegurado.paterno ?? '') + ' ' + data.asegurado.materno,
      documentoIdentidad: data.asegurado.documentoIdentidad,
      fecha: this.pipe.transform(data.fechaReserva, 'dd/MM/yyyy'),
      horaAsignacion: this.pipe.transform(data.fechaCreacion, 'dd/MM/yyyy hh:mm a'),
      horaAtencion: this.pipe.transform(data.fechaHoraAtencion, 'dd/MM/yyyy hh:mm a'),
      centroMedico: this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected),
      medicoTratante: this.user?.name,
    };
    const blob = await this.reporteService.generarJustificativoMedico(dataRepo, generateMedico);
    if (blob) {
      const blobUrl = URL.createObjectURL(blob);
      const printWindow: any = window.open(blobUrl, 'Print', 'height=800,width=1000');
      printWindow.print();

      setTimeout(() => {
        printWindow.close();
        URL.revokeObjectURL(blobUrl);
      }, 20000);
    }
  }
}
