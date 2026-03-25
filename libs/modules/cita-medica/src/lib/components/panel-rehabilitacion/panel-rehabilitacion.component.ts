import { DatePipe } from '@angular/common';
import { Component, ElementRef, OnInit } from '@angular/core';
import { Inhabilitacion } from '@pgr-cns/models/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { HorasService, InhabilitacionService, KardexService, RehabilitacionService, ReporteService, ReservasExtrasService, ReservasService } from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { CentroMedicoService, ConsultorioService } from '@pgr-cns/services/vigencia';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { LocalStorageService, MenubarService, UbicacionService } from '@pgr-cns/shared/components';
import { ConfirmationService, MenuItem, MessageService } from 'primeng/api';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-panel-rehabilitacion',
  templateUrl: './panel-rehabilitacion.component.html',
  styleUrls: ['./panel-rehabilitacion.component.scss']
})
export class PanelRehabilitacionComponent implements OnInit {
  regionalId = 0;
  centroMedicoId = 0;
  params: any;
  menuTable: MenuItem[] = [];

  loadingGrid = false;
  allConsultorios: any = [];
  consultorioMedicosCopy: any = [];
  consultorioMedicos: any = [];
  searchConsultorio = '';
  searchAsegurados = '';
  consultorioHorarioSelected: any;

  searchAsegurado = '';
  horarios: any = [];
  horariosCopy: any = [];
  horaSelected: any;
  reservas: any = []
  inhabilitaciones:Inhabilitacion[] = [];

  horasExtras: any = [];
  fichasAdicionales: any = [];

  openFormAseg = false;
  asignAsegurado: any;

  fechaReserva: Date = new Date();
  minDate: Date = new Date();
  dateDescription = this.pipe.transform(this.fechaReserva, 'EEEE d MMMM y');

  imageToShow: any;
  img = false;
  asegurado: any;
  consultorio: any;
  detalleEstadoAsegurado = '';
  regional: any;
  centroMedico: any;

  pdf: any;
  fullSideBar = false;
  fileBlob: any;

  regionales: any = [];
  regionalSelected: any;
  centrosMedicos: any = [];
  centroMedicoSelected: any;

  ultimoAporte: any = [];
  aportesAgrupados: any = [];
  alertaBoletaAsegurado = false;
  loadingBoleta = false;
  adscripcion: any;

  viewUserCreacion = false;
  dataNoAsegurado: any;
  horaNoAsegurado: any;
  selectNoAsegurado: any;

  openFormAsegCons = false;

  openFormBusqueda = false;

  openFormAsegPhone = false;

  dataUserCreation: any;
  turnos: any = [
    { descripcion: 'Todos', value: 0 },
    { descripcion: 'Mañana', value: 1 },
    { descripcion: 'Tarde', value: 2 },
    { descripcion: 'Noche', value: 3 },
  ];
  turnoSelected = 0;
  turnoActive = false;
  diasSemana: string[] = ['DOM', 'LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB'];
  diasSemanaPanel: string[] = ['LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB', 'DOM'];
  semanaActual: { nombre: string, fecha: number }[] = [];
  fechaLunesSemana: Date = this.getMonday(new Date());

  activeTitular = false;

  ultimoAporteVoluntarioAbogado: any;
  openFormNuevaProgramacion = false;
  reservaSeleccionada: any = null;
  openDetailReserva = false;
  openFormReprogramacion = false;

  openFormBusquedaRehabilitacion = false;
  dataBusquedaRehabilitacion: any;

  constructor(
    private localStorage: LocalStorageService,
    private consultorioService: ConsultorioService,
    private horasService: HorasService,
    private pipe: DatePipe,
    private reservasExtrasService: ReservasExtrasService,
    private rehabilitacionService: RehabilitacionService,
    private messageService: MessageService,
    private reporteService: ReporteService,
    private confirmationService: ConfirmationService,
    private ubicacionService: UbicacionService,
    private centroMedicoService: CentroMedicoService,
    private el: ElementRef,
    private menuBarService: MenubarService,
    private kardexService: KardexService,
    private reservasService: ReservasService,
    private inhabilitacionService: InhabilitacionService,
  ) { }

  ngOnInit(): void {
    const keyParam = 'Ventanilla Rehabilitación';
    this.params = this.localStorage.getKey(keyParam);
    this.params = this.params ? JSON.parse(this.params) : null;
    if (this.params) {
      const regionales = this.params.data.find((item: any) => item.nombre == 'regional');
      if (regionales) {
        if (regionales?.valores.length == 1) {
          this.regionalSelected = this.regionalId = Number(regionales.valores[0].valor);
        }
        this.getRegionales();
      }
      const centros = this.params.data.find((item: any) => item.nombre == 'centroMedico');
      if (this.regionalId > 0 && centros) {
        if (centros?.valores.length == 1) {
          this.centroMedicoId = Number(centros.valores[0].valor);
        }
        else {
          this.getCentrosMedicos();
        }
      }
    }
    this.getDataParametros();
    this.getDataDropdowns();
    this.generarSemanaActual();
    this.changeMenu();
  }

  changeMenu() {
    if (this.consultorioHorarioSelected) {
      this.menuTable = [
        {
          label: 'Programar',
          icon: 'pi pi-fw pi-calendar-plus',
          styleClass: 'commonButtons',
          command: () => {
            this.openFormNuevaProgramacion = true;
          },
        },
        {
          label: 'Reprogramar',
          icon: 'pi pi-fw pi-calendar-plus',
          styleClass: 'commonButtons',
          command: () => {
            this.openFormReprogramacion = true;
          },
        }];
    }
    this.menuTable = [...this.menuTable,
    {
      label: 'Detalle Programaciones',
      icon: 'pi pi-fw pi-print',
      styleClass: 'commonButtons',
      command: () => {
        this.printReservas();
      },
    },
    {
      label: 'Buscar',
      icon: 'pi pi-fw pi-search',
      styleClass: 'commonButtons',
      command: () => {
        if (this.consultorioHorarioSelected.tipoConsultorioId == 6) {
          this.dataBusquedaRehabilitacion = {
            regional: this.regionales.find((x: any) => x.id == this.regionalSelected)?.descripcion,
            centroMedicoId: this.centroMedicoSelected,
            centroMedico: this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected)?.descripcion,
            consultorioId: this.consultorioHorarioSelected?.consultorioId,
            consultorio: this.consultorioHorarioSelected.consultorio,
            medicoUsuario: this.consultorioHorarioSelected?.nombres,
            medicoUsuarioId: this.consultorioHorarioSelected?.medicoUsuarioId
          };
          this.openFormBusquedaRehabilitacion = true;
        } else {
          this.openFormBusqueda = true;
        }
      },
    }
    ];
  }

  async getDataParametros() {
    if (this.regionalId > 0) {
      this.regional = await lastValueFrom(this.ubicacionService.getById(this.regionalId));
    }
    if (this.centroMedicoId > 0) {
      this.centroMedico = await lastValueFrom(this.centroMedicoService.getById(this.centroMedicoId));
    }
  }

  getDataDropdowns() {
    forkJoin([
      this.consultorioService.getAllConsultorios({}),
      this.kardexService.getConsultorioMedicos({ centroMedicoId: this.centroMedicoSelected })
    ]).subscribe((allResult: any) => {
      this.allConsultorios = allResult[0];
      this.consultorioMedicosCopy = this.consultorioMedicos = allResult[1];
      this.consultorioMedicosCopy = this.consultorioMedicos = this.consultorioMedicos.map((x: any) => {
        const cons: any = this.getConsultorioDescripcion(x.consultorioId);
        x.consultorio = cons.descripcion;
        x.tipoConsultorioId = cons.tipoConsultorioId;
        x.keyTable = `${x.consultorioId}-${x.medicoUsuarioId}`;
        x.search = `${x.consultorio}-${x.nombres}`;
        x.centroMedico = this.centrosMedicos.find((c: any) => c.id == x.centroMedicoId)?.descripcion || '';
        x.regional = this.regionales.find((r: any) => r.id == x.ubicacionRegionalId)?.descripcion || '';
        return x;
      });
      this.consultorioMedicos.sort((a: any, b: any) => {
        const consultorioA = isNaN(a.consultorio) ? a.consultorio : parseInt(a.consultorio);
        const consultorioB = isNaN(b.consultorio) ? b.consultorio : parseInt(b.consultorio);
        if (consultorioA < consultorioB) {
          return -1;
        }
        if (consultorioA > consultorioB) {
          return 1;
        }
        return 0;
      });
      this.consultorioMedicosCopy = this.consultorioMedicos = this.consultorioMedicos.filter((x: any) => x.tipoConsultorioId == 6);
    });
  }

  async getRegionales() {
    this.regionales = await lastValueFrom(this.ubicacionService.getAll({}));
    this.regionales = this.menuBarService.hideOptions(
      'regional',
      this.regionales,
      'id',
      this.params,
      null
    );
    this.regionalSelected = this.regionales[0].id;
    if (this.regionalSelected > 0) {
      this.onChangeRegional();
    }
  }


  async onChangeRegional() {
    this.centrosMedicos = [];
    this.centroMedicoSelected = null;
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
    this.centroMedicoSelected = this.centrosMedicos[0].id;
    if (this.centroMedicoSelected > 0) {
      this.centroMedico = this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected);
      this.onChangeCentroMedico();
    }
  }


  async onChangeCentroMedico() {
    this.centroMedico = this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected);
    const data: any = { centroMedicoId: this.centroMedicoSelected };
    if (this.turnoSelected > 0) {
      data.turno = this.turnoSelected;
    }
    if (this.turnoActive) {
      data.filterToday = true;
    }
    this.consultorioMedicos = await lastValueFrom(this.kardexService.getConsultorioMedicos(data));

    this.consultorioMedicosCopy = this.consultorioMedicos = this.consultorioMedicos.map((x: any) => {
      const cons: any = this.getConsultorioDescripcion(x.consultorioId);
      x.consultorio = cons.descripcion;
      x.tipoConsultorioId = cons.tipoConsultorioId;
      x.keyTable = `${x.consultorioId}-${x.medicoUsuarioId}`;
      x.search = `${x.consultorio}-${x.nombres}`;
      x.centroMedico = this.centrosMedicos.find((c: any) => c.id == x.centroMedicoId)?.descripcion || '';
      x.regional = this.regionales.find((r: any) => r.id == this.regionalSelected)?.descripcion || '';
      return x;
    });
    this.consultorioMedicos.sort((a: any, b: any) => {
      const consultorioA = isNaN(a.consultorio) ? a.consultorio : parseInt(a.consultorio);
      const consultorioB = isNaN(b.consultorio) ? b.consultorio : parseInt(b.consultorio);
      if (consultorioA < consultorioB) {
        return -1;
      }
      if (consultorioA > consultorioB) {
        return 1;
      }
      return 0;
    });
    this.consultorioMedicosCopy = this.consultorioMedicos = this.consultorioMedicos.filter((x: any) => x.tipoConsultorioId == 6);
    this.consultorioHorarioSelected = null;
    this.horasExtras = [];
    this.horarios = [];
    this.asegurado = null;
    this.horaSelected = null;
  }

  getConsultorioDescripcion(id: number) {
    const cons = this.allConsultorios.find((x: any) => x.id == id);
    return cons;
  }

  onChangeTurno() {
    this.onChangeCentroMedico();
  }

  filterConsultorios() {
    if (this.searchConsultorio != '') {
      const consHor = this.consultorioMedicosCopy.filter((x: any) =>
        `${x.consultorio}`.includes(this.searchConsultorio.toUpperCase())
        || `${x.nombres}`.includes(this.searchConsultorio.toUpperCase())
      );
      this.consultorioMedicos = consHor;
    }
    else {
      this.consultorioMedicos = this.consultorioMedicosCopy;
    }
  }

  filterReservas() {
    this.asegurado = this.horaSelected = null;
    this.getDataReservas();
    if (this.searchAsegurados != '') {
      const horas = this.horariosCopy.filter((x: any) =>
        `${x.reserva?.asegurado?.nombres} ${x.reserva?.asegurado?.paterno} ${x.reserva?.asegurado?.materno}`.includes(this.searchAsegurados.toUpperCase())
        || `${x.reserva?.datosAsegurado.matriculaTitular}`.includes(this.searchAsegurados.toUpperCase())
        || `${x.reserva?.asegurado.documentoIdentidad}`.includes(this.searchAsegurados.toUpperCase())
      );
      if (horas.length == 0) {
        this.messageService.add({
          severity: 'warn',
          summary: 'Alerta',
          detail: 'No se encontraron registros',
        });
      } else {
        this.horarios = horas;
      }
    }
    else {
      this.horarios = this.horariosCopy;
    }
  }

  onSelectConsultorio() {
    this.changeMenu();
    this.getHoras();
  }

  async getHoras() {
    this.horasExtras = [];
    this.asegurado = null;
    this.horaSelected = null;

    const fechaLunesSemana = this.getMonday(this.fechaReserva);
    const fechaDomingoSemana = new Date(fechaLunesSemana);
    fechaDomingoSemana.setDate(fechaLunesSemana.getDate() + 6);
    const data: any = {
      fechaInicio: this.pipe.transform(fechaLunesSemana, 'yyyy-MM-dd'),
      fechaFin: this.pipe.transform(fechaDomingoSemana, 'yyyy-MM-dd'),
    }
    if (this.turnoSelected > 0) {
      data.turno = this.turnoSelected;
    }
    this.horarios = await lastValueFrom(this.horasService.getByConsultorioRehabilitacion(
      this.consultorioHorarioSelected?.consultorioId,
      this.consultorioHorarioSelected?.medicoUsuarioId,
      data
    ));

    this.inhabilitaciones = await lastValueFrom(this.inhabilitacionService.getInhabilitacionesRehabilitacion({
      consultorioId: this.consultorioHorarioSelected?.consultorioId,
      medicoUsuarioId: this.consultorioHorarioSelected?.medicoUsuarioId,
      fechaInicio: this.pipe.transform(fechaLunesSemana, 'yyyy-MM-dd'),
      fechaFin: this.pipe.transform(fechaDomingoSemana, 'yyyy-MM-dd'),
    }));

    if (this.horarios) {
      this.horarios = this.horarios.map((h: any) => {
        h.horasCopy = h.horas;
        h.horas = h.horas.filter((x: any) => !x.isAdicional);
        return h
      });

      const idsConsHor = this.horarios.map((x: any) => { return x.consultorioHorarioId });

      const fechaLunesSemana = this.getMonday(this.fechaReserva);
      const fechaDomingoSemana = new Date(fechaLunesSemana);
      fechaDomingoSemana.setDate(fechaLunesSemana.getDate() + 6);

      const fichasAdicionales = await lastValueFrom(this.reservasExtrasService.getFichasExtrasRehabilitacion({
        idsConsultorioHorario: idsConsHor,
        fechaInicio: this.pipe.transform(fechaLunesSemana, 'yyyy-MM-dd'),
        fechaFin: this.pipe.transform(fechaDomingoSemana, 'yyyy-MM-dd'),
      }));

      this.horarios = this.horarios.map((x: any) => {
        const fichasAd = fichasAdicionales.filter((f: any) => f.consultorioHorarioId == x.consultorioHorarioId);
        if (fichasAd.length > 0) {
          let i = 0;
          let hrsExtras = x.horasCopy.filter((h: any) => h.isAdicional === true);
          let extras: any = [];
          hrsExtras.forEach((h: any) => {
            i++;
            if (i <= fichasAd.length && h.horarioValido) {
              extras = [...extras, h];
            }
          });
          hrsExtras = extras;
          x.horas = [...x.horas, ...hrsExtras];
        }
        return x;
      });

    }
    this.getDataReservas();
  }

  onRowSelectFicha() {
    this.asegurado = null;
    this.selectNoAsegurado = null;
    this.horaNoAsegurado = this.horaSelected;
    this.viewUserCreacion = false;
    this.activeTitular = false;
    if (this.horaSelected?.reserva) {
      if (this.horaSelected?.reserva?.noAseguradoId > 0) {
        this.selectNoAsegurado = this.horaSelected?.reserva?.noAsegurado;
      } else {
      }
    } else {
      this.asegurado = null;
      if (this.horaSelected?.inhabilitado) {
        this.horaSelected = null;
        this.onRowUnselectFicha();
        this.messageService.add({
          severity: 'warn',
          summary: 'Alerta',
          detail: 'Horario inhabilitado',
        });
        return;
      }
      if (!this.verificarInhabilitados()) {
        if (this.horaSelected.isAdicional) {
          this.getDataReservas();
          const horarios = this.horarios.find((x: any) => x.consultorioHorarioId == this.horaSelected.consultorioHorarioId);
          const fichasLibres = horarios.horas.filter((x: any) => !(x.reserva) && !(x.isAdicional) && !(x.inhabilitado));
          if (fichasLibres.length > 0) {
            this.messageService.add({
              severity: 'warn',
              summary: 'Alerta',
              detail: 'Todavia tiene fichas disponibles libres',
            });
          }
          else {
            this.openFormAseg = true;
          }
        } else {
          this.openFormAseg = true;
        }
      } else {
        this.horaSelected = null;
      }
    }
  }

  onRowUnselectFicha() {
    this.asegurado = null;
    this.selectNoAsegurado = null;
  }

  async getDataReservas() {
    const fechaLunesSemana = this.getMonday(this.fechaReserva);
    const fechaDomingoSemana = new Date(fechaLunesSemana);
    fechaDomingoSemana.setDate(fechaLunesSemana.getDate() + 6);
    this.reservas = await lastValueFrom(this.rehabilitacionService.getReservas({
      consultorioId: this.consultorioHorarioSelected?.consultorioId,
      medicoUsuarioId: this.consultorioHorarioSelected?.medicoUsuarioId,
      fechaInicio: this.pipe.transform(fechaLunesSemana, 'yyyy-MM-dd'),
      fechaFin: this.pipe.transform(fechaDomingoSemana, 'yyyy-MM-dd'),
    }));
    if (this.reservas?.length > 0) {
      this.horarios.forEach((x: any) => {
        x.horas.forEach((h: any) => {
          const reservasHora = this.reservas.filter((w: any) => w.horaId === h.id);
          h.reservas = reservasHora;

          h.reservasPorDia = { LUN: [], MAR: [], MIE: [], JUE: [], VIE: [], SAB: [], DOM: [] };
          reservasHora.forEach((r: any) => {
            const fecha = new Date(r.fechaReserva);
            const dia = fecha.getDay();
            const diasSemanaPanel = ['LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB', 'DOM'];
            const nombreDia = dia === 0 ? 'DOM' : diasSemanaPanel[dia - 1];
            if (h.reservasPorDia[nombreDia]) {
              h.reservasPorDia[nombreDia].push(r);
            }
          });
        });
      });
    }
  }

  selectDate() {
    this.fechaLunesSemana = this.getMonday(this.fechaReserva);
    this.generarSemanaActual();
    this.asegurado = this.horaSelected = null;
    this.searchAsegurados = '';
    this.getHoras();
    this.dateDescription = this.pipe.transform(this.fechaReserva, 'EEEE d MMMM y');
  }

  addDay(cant: number) {
    if (cant === 0) {
      this.fechaReserva = new Date();
      this.fechaLunesSemana = this.getMonday(this.fechaReserva);
    } else {
      this.fechaLunesSemana.setDate(this.fechaLunesSemana.getDate() + (cant * 7));
      this.fechaReserva = new Date(this.fechaLunesSemana);
    }
    this.generarSemanaActual();
    this.asegurado = this.horaSelected = null;
    this.searchAsegurados = '';
    this.getHoras();
    this.dateDescription = this.pipe.transform(this.fechaReserva, 'EEEE d MMMM y');
    const elemenForm = this.el.nativeElement.querySelector(`#inputFechaReserva`);
    elemenForm.value = (this.pipe.transform(this.fechaReserva, 'dd-MM-yyyy'));
  }

  handleCloseForm($event: boolean) {
    this.openFormAseg = $event;
    this.horaSelected = null;
    if ($event) {
      this.openFormAseg = false;
    }
  }

  async handleAsign($event: any) {
    if ($event) {
      this.asignAsegurado = $event;
      const data = { aseguradoId: $event?.aseguradoId, grupoFamiliarId: $event?.grupoFamiliarId, fechaReserva: this.pipe.transform(this.fechaReserva, 'yyyy-MM-dd') }
      const listaReservas: any = await lastValueFrom(this.reservasService.getReservasByAseguradoFecha(data));
      if (listaReservas?.length > 0) {
        const alert = listaReservas[0];
        const cons = this.allConsultorios.find((x: any) => x.id == alert?.consultorioId);
        const centro: any = await lastValueFrom(this.centroMedicoService.getById(cons.centroMedicoId));
        let msg = `<br />El paciente <b>${alert?.asegurado}</b> ya cuenta con una programación vigente en:<br /><br />Centro Médico: <b>${centro?.descripcion}</b><br>Consultorio: <b>${cons?.descripcion}</b><br /> Médico:
          <b>${alert?.medico}</b><br />Ficha: <b>N° ${alert?.numero}</b> a horas <b>${alert?.inicio}</b><br />Estado: <b>${alert?.estado}</b><br><br>¿Desea continuar registrando una nueva ficha en este centro médico?`;
        if ($event.aseguradoId != alert.aseguradoId) {
          msg = `<br />Ya existe una reserva registrada para un miembro del grupo familiar. <br /> <br />Paciente: <b>${alert?.asegurado}</b><br />Centro Médico: <b>${centro?.descripcion}</b><br>Consultorio: <b>${cons?.descripcion}</b><br /> Médico:
          <b>${alert?.medico}</b><br />Ficha: <b>N° ${alert?.numero}</b> a horas <b>${alert?.inicio}</b><br />Estado: <b>${alert?.estado}</b><br><br>¿Desea continuar registrando una nueva ficha en este centro médico?`
        }

        this.confirmationService.confirm({
          message: msg,
          header: 'ALERTA DE RESERVAS',
          icon: 'pi pi-info-circle',
          acceptLabel: 'Si',
          accept: () => {
            this.openFormAseg = false;
          },
          reject: () => {
            this.openFormAseg = false;
          },
        });
      } else {
        this.openFormAseg = false;
      }
      if (new Date() > this.fechaReserva) {
        this.minDate = new Date();
      }
    }
  }

  async print(data: any) {
    const res = await lastValueFrom(this.reservasService.getById(data.id));
    if (res) {
      if (data.estadoReservaId == 1) {
        this.updateEstadoConfirmado(data);
      }
      if (this.horaSelected?.reserva?.noAseguradoId > 0) {
        this.reporteService.printNoAsegurado(data);
      } else {
        this.reporteService.print(data);
      }
    }
    else {
      this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'No se pudo imprimir la ficha, verifique los datos y vuelva a intentar' });
      this.getHoras();
    }
  }

  delete(data: any) {
    let paciente = '';
    if (this.horaSelected?.reserva?.noAseguradoId > 0) {
      paciente = `¿Esta seguro de Eliminar la ficha N° ${data.hora?.numero} del paciente ${data.noAsegurado?.nombres} ${data.noAsegurado?.paterno} ${data.noAsegurado?.materno}? `;
    } else {
      paciente = `¿Esta seguro de Eliminar la ficha N° ${data.hora?.numero} del paciente ${data.asegurado?.nombres} ${data.asegurado?.paterno} ${data.asegurado?.materno}? `;
    }
    this.confirmationService.confirm({
      message: paciente,
      header: data.tipoReserva == 3 ? 'Confirmar eliminación - RECONSULTA' : 'Confirmar eliminación',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => {
        this.reservasService.delete(data.id).subscribe((response) => {
          this.horarios.forEach((grupo: any) => {
            const hora = grupo.horas.find((h: any) => h.id == data.horaId);
            if (hora) {
              hora.reserva = null;
            }
            if (hora.id == this.horaSelected.id) {
              this.asegurado = null;
              this.horaSelected = null;
            }
          });
          this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Se anulo correctamente la reserva' });
          return response;
        });
      },
      rejectLabel: 'No',
      reject: () => { return; },
    });
  }

  confirmation(res: any) {
    let asegDesc = '';
    if (this.horaSelected?.reserva?.noAseguradoId > 0) {
      asegDesc = `${res.noAsegurado?.nombres} ${res.noAsegurado?.paterno} ${res.noAsegurado?.materno}`;
    }
    else {
      asegDesc = `${res.asegurado?.nombres} ${res.asegurado?.paterno} ${res.asegurado?.materno}`;
    }
    this.confirmationService.confirm({
      message: `¿Desea confirmar la ficha N° ${res.hora?.numero} del paciente ${asegDesc} ? `,
      header: 'Confirmación de Reserva',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => {
        this.updateEstadoConfirmado(res);
      },
      rejectLabel: 'No',
      reject: () => { return; },
    });
  }

  updateEstadoConfirmado(res: any) {
    const data = {
      estadoReservaId: 2,
      ubicacionRegionalId: this.regionalId,
    };
    this.reservasService.putEstado(res.id, data).subscribe({
      next: (x: any) => {
        this.messageService.add({
          severity: 'success',
          summary: '¡Confirmación exitoso!',
          detail: 'Se confirmo correctamente',
        });

        for (const hor of this.horarios) {
          const found = hor.horas.find((h: any) => h.id == x.horaId);
          if (found) {
            found.reserva = x;
            if (found.id == this.horaSelected.id) {
              this.asegurado = null;
              this.horaSelected = null;
              this.selectNoAsegurado = null;
            }
            break;
          }
        }
      },
      error: () => {
        this.getHoras();
        this.messageService.add({
          severity: 'warn',
          summary: 'Error',
          detail: 'No se pudo confirmar la reserva',
        });
      },
      complete: () => {
        return;
      },
    });
  }

  verificarEliminacion(res: any) {
    if (res) {
      const fechaActual = this.pipe.transform(new Date(), 'yyyy-MM-dd');
      const fecha = this.pipe.transform(Date.parse(res.fechaReserva), 'yyyy-MM-dd');
      return (res.estadoReservaId != 3 && new Date(Date.parse(`${fecha}`)) >= new Date(Date.parse(`${fechaActual}`)));

    }
    return false;
  }

  verificarInhabilitados() {
    const fechaActual = this.pipe.transform(new Date(), 'yyyy-MM-dd');
    const fechaReserva = this.pipe.transform(this.fechaReserva, 'yyyy-MM-dd');
    return new Date(Date.parse(`${fechaActual}`)) > new Date(Date.parse(`${fechaReserva}`));
  }

  async printReservas(isAdicional: boolean = false) {
    const regional: any = this.regionales.find((x: any) => x.id == this.regionalSelected);
    const centro: any = this.centrosMedicos.length > 0 ? this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected) : this.centroMedico;
    const consultorio: any = this.consultorioHorarioSelected;
    const consultorioHorario: any = this.consultorioHorarioSelected;
    const fecha: any = this.pipe.transform(this.fechaReserva, 'yyyy-MM-dd');
    if (this.centroMedico?.nivelAtencionId == 1) {
      const blob = await this.reporteService
        .printReservasPrimerNivel(consultorioHorario, fecha, regional.descripcion, centro.descripcion, consultorio.consultorio, consultorioHorario.nombres, isAdicional, centro.id);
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
        .printReservas(consultorioHorario, fecha, regional.descripcion, centro.descripcion, consultorio.consultorio, consultorioHorario.nombres, isAdicional);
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

  changeColor() {
    return;

  }

  agruparDatos(datos: any) {
    const grupos: any = {};
    datos.forEach((item: any) => {
      if (grupos[item.fuentePago]) {
        grupos[item.fuentePago].listaPagos.push({
          mes: item.mes,
          gestion: item.gestion,
          razonSocial: item.razonSocial,
          nombreCompleto: item.nombreCompleto,
          documentoIdentidad: item.documentoIdentidad,
          fechaNacimiento: item.fechaNacimiento,
          enteGestor: item.enteGestor,
        });
      } else {
        grupos[item.fuentePago] = {
          fuentePago: item.fuentePago,
          listaPagos: [{
            mes: item.mes,
            gestion: item.gestion,
            razonSocial: item.razonSocial,
            nombreCompleto: item.nombreCompleto,
            documentoIdentidad: item.documentoIdentidad,
            fechaNacimiento: item.fechaNacimiento,
            enteGestor: item.enteGestor,
          }]
        };
      }
    });
    return Object.values(grupos);
  }

  calcularEdad(fechaNacimiento: string) {
    const fechaNacimientoDate = new Date(fechaNacimiento);
    const today = new Date();
    const age = today.getFullYear() - fechaNacimientoDate.getFullYear();
    const m = today.getMonth() - fechaNacimientoDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < fechaNacimientoDate.getDate())) {
      return age - 1;
    }
    return age;
  }

  getConclusionCesantia(fechaBaja: any) {
    if (fechaBaja) {
      const fecha = this.pipe.transform(Date.parse(fechaBaja), 'yyyy-MM-dd');
      const conclusionCesantia = new Date(Date.parse(`${fecha}`));
      return conclusionCesantia.setDate(conclusionCesantia.getDate() + 60);
    }
    else return '';
  }

  handleCloseBusquedaReservas($event: boolean) {
    this.openFormBusqueda = $event;
    if ($event) {
      this.openFormBusqueda = false;
    }
  }

  async viewUserCreation() {
    this.viewUserCreacion = !this.viewUserCreacion;
    if (this.horaSelected?.reserva?.tipoReprogramacion) {
      this.dataUserCreation = await lastValueFrom(this.reservasService.getUserCreation({ id: this.horaSelected?.reserva?.id }));
      this.dataUserCreation.usuarioReprogramacion = this.horaSelected?.reserva?.usuarioCreacion;
      this.dataUserCreation.fechaReprogramacion = this.horaSelected?.reserva?.fechaCreacion;
      return;
    }
    this.dataUserCreation = {
      id: this.horaSelected?.reserva?.id,
      usuarioCreacion: this.horaSelected?.reserva?.usuarioCreacion,
      fechaCreacion: this.horaSelected?.reserva?.fechaCreacion,
    };
  }

  esDiaMarcado(diasAtencion: number[], dia: number): boolean {
    return diasAtencion.includes(dia);
  }

  getActiveTitular() {
    this.activeTitular = true;
  }

  detailASegurado() {
    window.open(`/admin/vigencia/vigencia-asegurado/detalle-asegurado/${this.asegurado?.aseguradoId}`, '_blank');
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

  generarSemanaActual() {
    const lunes = new Date(this.fechaLunesSemana);
    this.semanaActual = [];
    for (let i = 0; i < 7; i++) {
      const fecha = new Date(lunes);
      fecha.setDate(lunes.getDate() + i);
      this.semanaActual.push({
        nombre: this.diasSemanaPanel[i],
        fecha: fecha.getDate()
      });
    }
  }

  getMonday(date: Date): Date {
    const d = new Date(date);
    const day = d.getDay() === 0 ? 7 : d.getDay();
    d.setDate(d.getDate() - (day - 1));
    d.setHours(0, 0, 0, 0);
    return d;
  }

  esDiaValidoParaHorario(horario: any, dia: string): boolean {
    if (!horario?.diasAtencion) return false;

    let diasArray: number[] = [];
    if (typeof horario.diasAtencion === 'string') {
      try {
        diasArray = JSON.parse(horario.diasAtencion);
      } catch {
        return false;
      }
    } else {
      diasArray = horario.diasAtencion;
    }

    const numeroDia = dia === 'LUN' ? 1 :
      dia === 'MAR' ? 2 :
        dia === 'MIE' ? 3 :
          dia === 'JUE' ? 4 :
            dia === 'VIE' ? 5 :
              dia === 'SAB' ? 6 :
                dia === 'DOM' ? 7 : 0;

    return diasArray.includes(numeroDia);
  }

  esCeldaInhabilitada(dia: string, hora: string, horario: any, item: any): any {
    if (!this.inhabilitaciones || this.inhabilitaciones.length === 0) return null;

    if (!this.esDiaValidoParaHorario(horario, dia)) return null;

    if (item?.reservasPorDia?.[dia]?.length > 0) return null;

    const diaInfo = this.semanaActual.find(d => d.nombre === dia);
    if (!diaInfo) return null;

    const fechaCelda = new Date(this.fechaLunesSemana);
    const indiceDia = this.diasSemanaPanel.indexOf(dia);
    fechaCelda.setDate(this.fechaLunesSemana.getDate() + indiceDia);

    for (const inhabilitacion of this.inhabilitaciones) {
      const fechaInicio = new Date(inhabilitacion.fechaInicio);
      const fechaFin = new Date(inhabilitacion.fechaFin);
      
      fechaInicio.setHours(0, 0, 0, 0);
      fechaFin.setHours(23, 59, 59, 999);
      fechaCelda.setHours(0, 0, 0, 0);

      if (fechaCelda >= fechaInicio && fechaCelda <= fechaFin) {
        if (inhabilitacion.horarioCompleto) {
          return inhabilitacion;
        }

        if (inhabilitacion.horaInicio && inhabilitacion.horaFin) {
          const horaInicioInhab = this.convertirHoraAMinutos(inhabilitacion.horaInicio);
          const horaFinInhab = this.convertirHoraAMinutos(inhabilitacion.horaFin);
          const horaCelda = this.convertirHoraAMinutos(hora);

          if (horaCelda >= horaInicioInhab && horaCelda < horaFinInhab) {
            return inhabilitacion;
          }
        }
      }
    }

    return null;
  }

  private convertirHoraAMinutos(hora: string): number {
    if (!hora || hora.startsWith('-')) return -1; // Para horas inválidas
    
    const partes = hora.split(':');
    if (partes.length >= 2) {
      const horas = parseInt(partes[0]) || 0;
      const minutos = parseInt(partes[1]) || 0;
      return horas * 60 + minutos;
    }
    return -1;
  }


  handleCloseNuevaProgramacion($event: boolean) {
    this.openFormNuevaProgramacion = $event;
    if ($event) {
      this.openFormNuevaProgramacion = false;
      this.addDay(0);
    }
  }

  async printFichaRehabilitacion() {
    this.reporteService.printFichaRehabilitacion({});
  }

  selectReserva(res: any) {
    this.reservaSeleccionada = res;
    this.openDetailReserva = true;
  }

  handleCloseDetalleReserva($event: boolean) {
    this.reservaSeleccionada = null;
    this.openDetailReserva = $event;
    if ($event) {
      this.openDetailReserva = false;
      this.addDay(0);
    }
  }

  handleCloseReprogramacion($event: boolean) {
    this.openFormReprogramacion = $event;
    if ($event) {
      this.openFormReprogramacion = false;
      this.addDay(0);
    }
  }

  handleCloseBusquedaReservasRehabilitacion($event: boolean) {
    this.addDay(0);
    this.openFormBusquedaRehabilitacion = $event;
    if ($event) {
      this.openFormBusquedaRehabilitacion = false;
    }
  }
}