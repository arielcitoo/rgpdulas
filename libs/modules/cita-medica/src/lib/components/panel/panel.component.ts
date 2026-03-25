import { DatePipe } from '@angular/common';
import { Component, ElementRef, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Router } from '@angular/router';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AporteAseguradoService, AseguradosService, ConsultorioHorarioService, HorarioService, HorasService, KardexService, ReporteService, ReservasExtrasService, ReservasService } from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AdscripcionService, CentroMedicoService, ConsultorioService, VigenciaService } from '@pgr-cns/services/vigencia';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { LocalStorageService, MenubarService, UbicacionService } from '@pgr-cns/shared/components';
import { ConfirmationService, MenuItem, MessageService } from 'primeng/api';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-panel',
  templateUrl: './panel.component.html',
  styleUrls: ['./panel.component.scss']
})
export class PanelComponent implements OnInit {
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
  consultorioSelected: any;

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

  openFormReprogramacion = false;

  openFormReprogramacionPersonal = false;

  isReservaCitaMedica = true;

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

  activeTitular = false;

  ultimoAporteVoluntarioAbogado: any;
  reprogramacionesSelected = false;
  dataReprogramacion: any;
  dataReprogramacionIndividual: any;
  medicoUsuarioSelected: any;

  dayStatusArray: any[] = [];

  disabledDates: Date[] = [];
  openAlertaValidacion = false;
  dataAlertaValidacion: any;
  tipoValidacion = 0; // 1-Validar, 2-Impresion

  constructor(
    private localStorage: LocalStorageService,
    private consultorioService: ConsultorioService,
    private horasService: HorasService,
    private pipe: DatePipe,
    private reservasExtrasService: ReservasExtrasService,
    private reservasService: ReservasService,
    private messageService: MessageService,
    private reporteService: ReporteService,
    private confirmationService: ConfirmationService,
    private aseguradosService: AseguradosService,
    private sanitizer: DomSanitizer,
    private ubicacionService: UbicacionService,
    private centroMedicoService: CentroMedicoService,
    private el: ElementRef,
    private vigenciaService: VigenciaService,
    private menuBarService: MenubarService,
    private adscripcionService: AdscripcionService,
    private aporteAseguradoService: AporteAseguradoService,
    private kardexService: KardexService,
    private horarioService: HorarioService
  ) { }

  ngOnInit(): void {
    const keyParam = 'Ventanilla';
    this.params = this.localStorage.getKey(keyParam);
    this.params = this.params ? JSON.parse(this.params) : null;
    if (this.params) {
      const regionales = this.params.data.find((item: any) => item.nombre == 'regional');
      if (regionales) {
        if (regionales?.valores.length == 1) {
          this.regionalSelected = this.regionalId = Number(regionales.valores[0].valor);
        }
        // else {
        this.getRegionales();
        // }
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
    this.changeStateMenu(false);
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
      // this.consultorioHorarioService.getListadoByCentroMedico({ centroMedicoId: this.centroMedicoId }),
      this.kardexService.getConsultorioMedicos({ centroMedicoId: this.centroMedicoSelected })
    ]).subscribe((allResult: any) => {
      this.allConsultorios = allResult[0];
      // this.ConsultorioHorarios = allResult[1];
      // this.ConsultorioHorariosCopy = this.ConsultorioHorarios = this.ConsultorioHorarios.map((x: any) => {
      //   const cons: string = this.getConsultorioDescripcion(x.consultorioId)?.descripcion;
      //   x.consultorio = cons;
      //   return x;
      // });
      // this.ConsultorioHorarios.sort((a: any, b: any) => {
      //   const consultorioA = isNaN(a.consultorio) ? a.consultorio : parseInt(a.consultorio);
      //   const consultorioB = isNaN(b.consultorio) ? b.consultorio : parseInt(b.consultorio);
      //   if (consultorioA < consultorioB) {
      //     return -1;
      //   }
      //   if (consultorioA > consultorioB) {
      //     return 1;
      //   }
      //   return 0;
      // });
      // this.ConsultorioHorariosCopy = this.ConsultorioHorarios;
      this.consultorioMedicosCopy = this.consultorioMedicos = allResult[1];
      this.consultorioMedicosCopy = this.consultorioMedicos = this.consultorioMedicos.map((x: any) => {
        const cons: string = this.getConsultorioDescripcion(x.consultorioId)?.descripcion;
        x.consultorio = cons;
        x.keyTable = `${x.consultorioId}-${x.medicoUsuarioId}`;
        x.search = `${x.consultorio}-${x.nombres}`;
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
      this.consultorioMedicosCopy = this.consultorioMedicos;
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
    // const turno = this.turnoSelected == 0 ? null : this.turnoSelected;
    this.consultorioMedicos = await lastValueFrom(this.kardexService.getConsultorioMedicos(data));
    this.consultorioMedicosCopy = this.consultorioMedicos = this.consultorioMedicos.map((x: any) => {
      const cons = this.getConsultorioDescripcion(x.consultorioId);
      x.consultorio = cons?.descripcion;
      x.tipoConsultorioId = cons?.tipoConsultorioId;
      x.keyTable = `${x.consultorioId}-${x.medicoUsuarioId}`;
      x.search = `${x.consultorio}-${x.nombres}`;
      return x;
    });
    this.consultorioMedicosCopy = this.consultorioMedicos = this.consultorioMedicos.filter((x: any) => x.tipoConsultorioId != 6);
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
    this.consultorioMedicosCopy = this.consultorioMedicos;
    this.consultorioHorarioSelected = null;
    this.horasExtras = [];
    this.horarios = [];
    this.asegurado = null;
    this.horaSelected = null;

    this.changeStateMenu(false);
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
    this.getHoras();
    this.changeStateMenu(true);
    this.consultorioSelected = this.consultorioHorarioSelected.consultorioId;
    this.medicoUsuarioSelected = this.consultorioHorarioSelected.medicoUsuarioId;
  }
  onUnSelectConsultorio() {
    this.changeStateMenu(false);
  }

  async getHoras() {
    this.horasExtras = [];
    this.asegurado = null;
    this.horaSelected = null;

    const data: any = {
      fechaReserva: this.pipe.transform(this.fechaReserva, 'yyyy-MM-dd'),
      horaId: 0,
    }
    if (this.turnoSelected > 0) {
      data.turno = this.turnoSelected;
    }
    this.horarios = await lastValueFrom(this.horasService.getByConsultorio(
      this.consultorioHorarioSelected?.consultorioId,
      this.consultorioHorarioSelected?.medicoUsuarioId,
      data
    ));
    if (this.horarios) {
      const horariosCopy = this.horarios;
      this.horarios = this.horarios.map((h: any) => {
        h.horasCopy = h.horas;
        h.horas = h.horas.filter((x: any) => !x.isAdicional);
        return h
      });

      const idsConsHor = this.horarios.map((x: any) => { return x.consultorioHorarioId });

      const fichasAdicionales = await lastValueFrom(this.reservasExtrasService.getFichasExtras({
        idsConsultorioHorario: idsConsHor,
        fecha: this.pipe.transform(this.fechaReserva, 'yyyy-MM-dd')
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

      // this.horariosCopy = [...this.horarios, ...this.horasExtras];
      // this.horarios = [...this.horarios, ...this.horasExtras];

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
        this.viewVigencia(this.horaSelected?.reserva);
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
    // this.horarios = this.horariosCopy;
    this.reservas = await lastValueFrom(this.reservasService.getByMedicoConsultorio({
      consultorioId: this.consultorioHorarioSelected?.consultorioId,
      medicoUsuarioId: this.consultorioHorarioSelected?.medicoUsuarioId,
      fechaReserva: this.pipe.transform(this.fechaReserva, 'yyyy-MM-dd'),
    }));
    if (this.reservas?.length > 0) {
      this.horarios.forEach((x: any) => {
        x.horas.forEach((h: any) => {
          const reserva = this.reservas.find((w: any) => w.horaId === h.id);
          if (reserva) {
            h.reserva = reserva;
          }
        });
      });
    }
  }

  selectDate() {
    this.asegurado = this.horaSelected = null;
    this.searchAsegurados = '';
    this.getHoras();
    this.dateDescription = this.pipe.transform(this.fechaReserva, 'EEEE d MMMM y');
  }

  addDay(cant: number) {
    if (cant == 0) {
      this.fechaReserva = new Date();
    } else {
      this.fechaReserva.setDate(this.fechaReserva.getDate() + cant);
    }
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
            this.add();
            this.openFormAseg = false;
          },
          reject: () => {
            this.openFormAseg = false;
          },
        });
      } else {
        this.add();
        this.openFormAseg = false;
      }
      if (new Date() > this.fechaReserva) {
        this.minDate = new Date();
      }
    }
  }

  async add() {
    const data = {
      fechaReserva: this.pipe.transform(this.fechaReserva, 'yyyy-MM-dd'),
      observaciones: '',
      horaId: this.horaSelected.id,
      aseguradoId: this.asignAsegurado.aseguradoId,
      consultorioHorarioId: this.horaSelected.consultorioHorarioId,
      medicoUsuarioId: this.consultorioHorarioSelected.medicoUsuarioId,
      estadoReservaId: 1,
      fuenteRegistroId: 3,
      consultorioAdscritoId: this.asignAsegurado.consultorioId,
      consultorioAdscrito: this.asignAsegurado.consultorio,
      grupoFamiliarId: this.asignAsegurado.grupoFamiliarId,
      tipoReserva: this.horaSelected.isAdicional ? 9 : this.asignAsegurado.isNuevo ? 1 : 2,
      isNuevo: this.asignAsegurado.isNuevo,
      isVentanilla: true,
    };
    this.reservasService.post(data).subscribe({
      next: (x: any) => {
        for (const hor of this.horarios) {
          const found = hor.horas.find((h: any) => h.id == x.horaId);
          if (found) {
            found.reserva = x;
            this.horaSelected = found;
            break;
          }
        }
        this.getDataVigencia(x);
        this.saveEnd(true);
        this.messageService.add({
          severity: 'success',
          summary: '¡Registro exitoso!',
          detail: 'Se guardo correctamente',
        });
      },
      error: () => {
        this.messageService.add({
          severity: 'warn',
          summary: 'Alerta',
          detail: 'No se guardo el registro, se actualizo las horas disponibles, vuelva a intentar nuevamente',
        });
      },
      complete: () => {
        this.getDataReservas();
      },
    });
  }

  saveEnd(type: boolean) {
    if (type) {
      this.minDate = new Date();
      this.getDataReservas();
      this.asignAsegurado = null;
    }
  }

  async print(data: any) {
    const res = await lastValueFrom(this.reservasService.getById(data.id));
    if (data.noAseguradoId > 0) {
      this.printConfirmation(data);
    }
    if (res) {
      this.tipoValidacion = 2;
      this.validarConfirmacion(data);
    }
    else {
      this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'No se pudo imprimir la ficha, verifique los datos y vuelva a intentar' });
      this.getHoras();
    }
  }

  printConfirmation(data: any) {
    if (data.estadoReservaId == 1) {
      this.updateEstadoConfirmado(data);
    }
    if (this.horaSelected?.reserva?.noAseguradoId > 0) {
      this.reporteService.printNoAsegurado(data);
    } else {
      this.reporteService.print(data);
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
            if (hora?.id == this.horaSelected.id) {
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
    this.tipoValidacion = 1;
    if (res.noAseguradoId > 0) {
      this.updateEstadoConfirmado(res);
      return;
    }
    this.validarConfirmacion(res);

  }

  public convertirMesANumero(mes: string): number {
    const meses: { [key: string]: number } = {
      'ENERO': 1, 'Enero': 1, 'enero': 1,
      'FEBRERO': 2, 'Febrero': 2, 'febrero': 2,
      'MARZO': 3, 'Marzo': 3, 'marzo': 3,
      'ABRIL': 4, 'Abril': 4, 'abril': 4,
      'MAYO': 5, 'Mayo': 5, 'mayo': 5,
      'JUNIO': 6, 'Junio': 6, 'junio': 6,
      'JULIO': 7, 'Julio': 7, 'julio': 7,
      'AGOSTO': 8, 'Agosto': 8, 'agosto': 8,
      'SEPTIEMBRE': 9, 'Septiembre': 9, 'septiembre': 9,
      'OCTUBRE': 10, 'Octubre': 10, 'octubre': 10,
      'NOVIEMBRE': 11, 'Noviembre': 11, 'noviembre': 11,
      'DICIEMBRE': 12, 'Diciembre': 12, 'diciembre': 12
    };

    const numeroMes = parseInt(mes);
    if (!isNaN(numeroMes)) {
      return numeroMes;
    }

    return meses[mes] || 0;
  }

  public esMesAnterior(mes: string, gestion: string): boolean {
    const fechaActual = new Date();
    const mesAnterior = fechaActual.getMonth() === 0 ? 12 : fechaActual.getMonth();
    const gestionAnterior = fechaActual.getMonth() === 0 ? fechaActual.getFullYear() - 1 : fechaActual.getFullYear();

    const numeroMes = this.convertirMesANumero(mes);
    const numeroGestion = parseInt(gestion);

    return numeroMes === mesAnterior && numeroGestion === gestionAnterior;
  }

  validarConfirmacion(res: unknown) {
    const alertas: any[] = [];

    if (this.aportesAgrupados.length == 0) {
      alertas.push(
        {
          type: 1, message: 'No se pudo validar la información de aportes del asegurado en línea.<br>De forma alternativa, puede considerarse la verificación física (papeleta de pago), si corresponde.'
        },
      );
    } else if (this.aportesAgrupados) {
      const fechaActual = new Date();
      const mesAnterior = fechaActual.getMonth() === 0 ? 12 : fechaActual.getMonth();
      const gestionAnterior = fechaActual.getMonth() === 0 ? fechaActual.getFullYear() - 1 : fechaActual.getFullYear();

      const tienePlanillaMesAnterior = this.aportesAgrupados.some((aporte: any) => {
        return aporte.listaPagos.some((pago: any) =>
          this.convertirMesANumero(pago.mes) === mesAnterior && parseInt(pago.gestion) === gestionAnterior
        );
      });

      if (!tienePlanillaMesAnterior) {
        alertas.push(
          { type: 2, message: 'No existe la información de la planilla del mes anterior.' }
        );
      }
    }
    const fechaActualStr = this.pipe.transform(new Date(), 'yyyy-MM-dd');
    if (this.asegurado && this.asegurado.parametroEstadoId == 2 && fechaActualStr && fechaActualStr < this.asegurado.fechaFinCesantia) {
      alertas.push(
        { type: 3, message: `Fecha Fin Cesantia: ${this.pipe.transform(this.asegurado.fechaFinCesantia, 'dd-MM-yyyy')}`, msjAlternativo: '' },
      );
    }
    if (this.asegurado && this.asegurado.parametroEstadoId == 2 && this.asegurado.parametroTipoBeneficiario == 14) {
      alertas.push(
        { type: 1, message: `Seguro vigente hasta: ${this.pipe.transform(this.asegurado.fechaFinAfiliacion, 'dd-MM-yyyy')}`, msjAlternativo: '' },
      );
    }
    if (this.asegurado && this.asegurado.parametroEstadoId == 2 && fechaActualStr && this.asegurado.fechaFinCesantia < fechaActualStr) {
      alertas.push(
        { type: 3, message: `La vigencia del seguro finalizó el ${this.pipe.transform(this.asegurado.fechaFinCesantia, 'dd-MM-yyyy')}`, msjAlternativo: '' },
      );
    }
    if (this.asegurado.estadoMora == 'M') {
      alertas.push(
        { type: 4, message: 'La empresa empleadora se encuentra en estado de MORA.' },
      );
    }
    if (alertas.length > 0) {
      this.dataAlertaValidacion = {
        centroMedicoId: this.centroMedicoSelected,
        consultorioId: null,
        medicoUsuarioId: null,
        reserva: res,
        alertas: alertas
      };
      this.openAlertaValidacion = true;
    } else {
      if (this.tipoValidacion == 1) {
        this.confirmationReserva(res);
      } else if (this.tipoValidacion == 2) {
        this.printConfirmation(res);
      }
    }
  }

  confirmationReserva(res: any) {
    // let asegDesc = '';
    // if (this.horaSelected?.reserva?.noAseguradoId > 0) {
    //   asegDesc = `${res.noAsegurado?.nombres} ${res.noAsegurado?.paterno} ${res.noAsegurado?.materno}`;
    // }
    // else {
    //   asegDesc = `${res.asegurado?.nombres} ${res.asegurado?.paterno} ${res.asegurado?.materno}`;
    // }
    // this.confirmationService.confirm({
    //   message: `¿Desea confirmar la ficha N° ${res.hora?.numero} del paciente ${asegDesc} ? `,
    //   header: 'Confirmación de Reserva',
    //   icon: 'pi pi-info-circle',
    //   acceptLabel: 'Si',
    //   accept: () => {
    this.updateEstadoConfirmado(res);
    //   },
    //   rejectLabel: 'No',
    //   reject: () => { return; },
    // });
  }

  reprogramacion(res: any) {
    this.dataReprogramacionIndividual = {
      centroMedicoId: this.centroMedicoSelected,
      consultorioId: null,
      medicoUsuarioId: null,
      reserva: res
    };
    this.isReservaCitaMedica = true;
    this.openFormReprogramacionPersonal = true;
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

  viewVigencia(data: any) {
    this.getDataVigencia(data);
  }

  async getDataVigencia(data: any) {
    this.imageToShow = null;
    this.img = false;
    this.ultimoAporte = [];
    this.aportesAgrupados = [];
    this.alertaBoletaAsegurado = false;
    this.asegurado = await lastValueFrom(this.aseguradosService.getEstadoMora({ aseguradoId: data.aseguradoId }));
    if (this.asegurado) {
      if (this.asegurado.parametroEstadoId == 2) {
        const fechaCesantia: Date = new Date(Date.parse(this.asegurado.fechaFinLaboral));
        fechaCesantia.setDate(fechaCesantia.getDate() + 60);
        const fecha = this.pipe.transform(new Date(), 'yyyy-MM-dd');
        const fechaActual = new Date(Date.parse(`${fecha} 00: 00`));
        if (fechaCesantia >= fechaActual) {
          this.detalleEstadoAsegurado = 'CESANTIA';
        } else {
          this.detalleEstadoAsegurado = this.asegurado.estadoAsegurado;
        }
      }

      this.getImagenAsegurado();
      if (this.asegurado.consultorioId > 0) {
        this.getConsultorio();
      }
      if (this.asegurado) {
        this.getUltimoAporte(this.asegurado);
        this.getDataAdscripcion();
      }
    }
  }

  async getConsultorio() {
    this.consultorio = await lastValueFrom(this.consultorioService.getById(this.asegurado.consultorioId));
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

  verificarEliminacion(res: any) {
    if (res) {
      // if (res?.tipoReserva != 3) {
      const fechaActual = this.pipe.transform(new Date(), 'yyyy-MM-dd');
      const fecha = this.pipe.transform(Date.parse(res.fechaReserva), 'yyyy-MM-dd');
      return (res.estadoReservaId != 3 && new Date(Date.parse(`${fecha}`)) >= new Date(Date.parse(`${fechaActual}`)));
      // }
      // if (res?.tipoReserva == 3) {
      //   const centro = this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected);
      //   const fechaActual = this.pipe.transform(new Date(), 'yyyy-MM-dd');
      //   const fecha = this.pipe.transform(Date.parse(res.fechaReserva), 'yyyy-MM-dd');
      //   return (centro.eliminacionReservas && res.estadoReservaId != 3 && new Date(Date.parse(`${fecha}`)) >= new Date(Date.parse(`${fechaActual}`)));
      // }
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

  changeColor($event: any) {
    return;

  }

  changeStateMenu(value: boolean) {
    if (value) {
      this.menuTable = [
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
        },
        {
          label: 'Buscar',
          icon: 'pi pi-fw pi-search',
          styleClass: 'commonButtons',
          command: () => {
            this.openFormBusqueda = true;
          },
        },
        {
          label: 'Reprogramaciones',
          icon: 'pi pi-fw pi-clock',
          styleClass: 'commonButtons',
          command: () => {
            this.dataReprogramacion = {
              consultorioId: this.consultorioSelected,
              centroMedicoId: this.centroMedicoSelected,
              medicoUsuarioId: this.medicoUsuarioSelected,
              consultorioHorarioId: this.consultorioHorarioSelected,
              fechaReserva: this.pipe.transform(this.fechaReserva, 'yyyy-MM-dd'),
            };
            this.isReservaCitaMedica = true;
            this.openFormReprogramacion = true;
          }
        }

      ];
    } else {
      this.menuTable = [
        {
          label: 'Buscar',
          icon: 'pi pi-fw pi-search',
          styleClass: 'commonButtons',
          command: () => {
            this.openFormBusqueda = true;
          },
        }
      ];
    }
  }

  changeStateReprogramaciones(value: boolean) {
    if (value) {
      this.reprogramacionesSelected = true;
    } else {
      this.reprogramacionesSelected = false;
    }
  }

  async getUltimoAporte(asegurado: any) {
    this.loadingBoleta = true;
    this.alertaBoletaAsegurado = false;
    const ci = asegurado?.documentoIdentidadTitular.split(' ')[0];
    this.vigenciaService.getUltimoPago(ci, this.pipe.transform(Date.parse(asegurado?.fechaNacimientoTitular), 'yyyy-MM-dd'), asegurado?.aseguradoId)
      .subscribe({
        next: (x: any) => {
          this.ultimoAporte = x;
          if (this.ultimoAporte) {
            this.aportesAgrupados = this.agruparDatos(this.ultimoAporte).map((aporte: any) => {
              if (aporte.fuentePago === 'VOLUNTARIO' || aporte.fuentePago === 'ABOGADO') {
                return {
                  ...aporte,
                  fuentePago: 'Kardex - Cotización'
                };
              }
              return aporte;
            });
            if (this.aportesAgrupados.length == 0) {
              this.alertaBoletaAsegurado = true;
            }
            const aporteCNS = this.aportesAgrupados.find((x: any) => x.fuentePago == 'Kardex - Cotización');
            if (aporteCNS) {
              this.ultimoAporteVoluntarioAbogado = `${aporteCNS.listaPagos[0].mes} ${aporteCNS.listaPagos[0].gestion}`
            }

            this.saveUltimoAporte(x);
          }
        },
        error: () => {
          return;
        },
        complete: () => {
          this.loadingBoleta = false;
          this.getUltimoAporteExterno(asegurado);
        },
      });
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

  async getUltimoAporteExterno(asegurado: any) {
    this.loadingBoleta = true;
    const ci = asegurado?.documentoIdentidadTitular.split(' ')[0];
    this.vigenciaService.getUltimoPagoExterno(ci, this.pipe.transform(Date.parse(asegurado?.fechaNacimientoTitular), 'yyyy-MM-dd'), asegurado?.aseguradoId)
      .subscribe({
        next: (x: any) => {
          if (x) {
            const aportesExternos = this.agruparDatos(x);
            this.aportesAgrupados = [...this.aportesAgrupados, ...aportesExternos];
            this.saveUltimoAporte(x);
          }
        },
        error: () => {
          return;
        },
        complete: () => {
          this.loadingBoleta = false;
        },
      });
  }

  GetUltimaBoletaPago() {
    this.ultimoAporte = [];
    this.aportesAgrupados = [];
    this.alertaBoletaAsegurado = false;
    if (this.asegurado) {
      this.getUltimoAporte(this.asegurado);
    }
  }

  async getDataAdscripcion() {
    this.adscripcion = await lastValueFrom(this.adscripcionService.getByGrupoFamiliarId(this.asegurado.grupoFamiliarId));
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

  async succesRegisterNoAsegurado($event: any) {
    if ($event) {
      this.dataNoAsegurado = $event;
      const data = { noAseguradoId: $event?.noAseguradoId, fechaReserva: this.pipe.transform(this.fechaReserva, 'yyyy-MM-dd') }
      const listaReservas: any = await lastValueFrom(this.reservasService.getReservasByNoAseguradoFecha(data));
      if (listaReservas?.length > 0) {
        const cons = this.allConsultorios.find((x: any) => x.id == listaReservas[0].consultorioHorario?.consultorioId);
        this.confirmationService.confirm({
          message: `Ya existe un registro de esta persona en <b>${cons?.descripcion}</b><br>Correspondiente al médico
          <b>${listaReservas[0].consultorioHorario?.medicoUsuario?.nombres}</b><br><br>Continuar con el registro?`,
          header: 'ALERTA DE RESERVAS',
          icon: 'pi pi-info-circle',
          acceptLabel: 'Si',
          accept: () => {
            this.addNoAsegurado();
            this.openFormAseg = false;
          },
          reject: () => {
            this.openFormAseg = false;
          },
        });
      } else {
        this.addNoAsegurado();
        this.openFormAseg = false;
      }
      if (new Date() > this.fechaReserva) {
        this.minDate = new Date();
      }
    }
  }

  async addNoAsegurado() {
    const data = {
      fechaReserva: this.pipe.transform(this.fechaReserva, 'yyyy-MM-dd'),
      observaciones: '',
      horaId: this.horaNoAsegurado?.id,
      aseguradoId: 0,
      consultorioHorarioId: this.horaSelected.consultorioHorarioId,
      medicoUsuarioId: this.consultorioHorarioSelected.medicoUsuarioId,
      estadoReservaId: 1,
      fuenteRegistroId: 3,
      consultorioAdscritoId: 0,
      consultorioAdscrito: '',
      grupoFamiliarId: 0,
      tipoReserva: this.horaNoAsegurado?.isAdicional ? 9 : 2,
      isNuevo: false,
      isExterno: true,
      noAseguradoId: this.dataNoAsegurado.noAseguradoId
    };
    this.reservasService.post(data).subscribe({
      next: (x: any) => {
        this.horaNoAsegurado = null;

        for (const hor of this.horarios) {
          const found = hor.horas.find((h: any) => h.id == x.horaId);
          if (found) {
            found.reserva = x;
            this.horaSelected = found;
            break;
          }
        }
        // this.horarios.find((w: any) => w.id == x.horaId).reserva = x;
        // this.horaSelected = this.horarios.find((w: any) => w.id == x.horaId);
        this.selectNoAsegurado = x.noAsegurado;
        this.saveEnd(true);
        this.messageService.add({
          severity: 'success',
          summary: '¡Registro exitoso!',
          detail: 'Se guardo correctamente',
        });
      },
      error: () => {
        this.messageService.add({
          severity: 'warn',
          summary: 'Alerta',
          detail: 'No se guardo el registro, se actualizo las horas disponibles, vuelva a intentar nuevamente',
        });
      },
      complete: () => {
        this.getDataReservas();
      },
    });
  }

  handleCloseFormConsAseg($event: boolean) {
    this.openFormAsegCons = $event;
    if ($event) {
      this.openFormAsegCons = false;
      this.getDataAdscripcion();
    }
  }

  handleCloseBusquedaReservas($event: boolean) {
    this.openFormBusqueda = $event;
    if ($event) {
      this.openFormBusqueda = false;
    }
  }

  handleCloseReprogramaciones($event: boolean) {
    this.openFormReprogramacion = $event;
    if ($event) {
      this.openFormReprogramacion = false;
      this.getHoras();
    }
  }

  handleCloseReprogramacionesPersonal($event: boolean) {
    this.openFormReprogramacionPersonal = $event;
    if ($event) {
      this.openFormReprogramacionPersonal = false;
      this.getHoras();
    }
  }

  saveUltimoAporte(aportes: any) {
    if (aportes.length === 0) {
      return;
    }
    const maxAporte = (aporte1: any, aporte2: any) => {
      if (aporte1.gestion > aporte2.gestion) {
        return aporte1;
      } else if (aporte1.gestion < aporte2.gestion) {
        return aporte2;
      } else {
        return aporte1.mes > aporte2.mes ? aporte1 : aporte2;
      }
    };
    const ultimoAporte = aportes.reduce(maxAporte);
    const data: any = {
      grupoFamiliarId: this.asegurado?.grupoFamiliarId,
      gestion: ultimoAporte?.gestion,
      mes: ultimoAporte?.mes,
      razonSocial: ultimoAporte?.razonSocial,
      nit: "",
      tipoRegistro: 1,
      fuente: ultimoAporte.fuentePago
    };
    if (ultimoAporte.fuentePago == "IBC") {
      data.fechaUltimoPago = ultimoAporte.fechaUltimoPago;
    }
    this.aporteAseguradoService.postAporteAsegurado(data).subscribe();
  }

  handleCloseFormAsegPhone($event: boolean) {
    this.openFormAsegPhone = $event;
    if ($event) {
      this.openFormAsegPhone = false;
    }
  }

  AsignAseguradoPhone($event: string) {
    this.asegurado.celular = $event;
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

  onCalendarShow() {
    setTimeout(() => {
      this.getDataForCalendar(this.fechaReserva);
    }, 100);
  }

  onCalendarMonthChange(event: any) {
    const currentViewDate = event.month !== undefined && event.year !== undefined
      ? new Date(event.year, event.month - 1, 1)
      : new Date();
    this.getDataForCalendar(currentViewDate);
  }

  getDataForCalendar(fechaCalendario: Date) {
    this.dayStatusArray = [];

    const fechaAUsar = fechaCalendario || new Date(this.fechaReserva.getFullYear(), this.fechaReserva.getMonth(), 1);

    const data = {
      consultorioId: this.consultorioHorarioSelected?.consultorioId,
      medicoUsuarioId: this.consultorioHorarioSelected?.medicoUsuarioId,
      fecha: this.pipe.transform(fechaAUsar, 'yyyy-MM-dd'),
    };
    this.horarioService.getVerificarCalendario(data).subscribe({
      next: (res: any) => {
        this.dayStatusArray = res.map((item: any) => ({
          day: item.dia,
          status: item.estado, // 'ocupado' o 'parcial'
        }));
        this.applyCalendarColors();
      },
      error: (err: any) => {
        console.error('Error fetching calendar data:', err);
      },
    });
  }

  applyCalendarColors() {
    const calendarCells = document.querySelectorAll('.custom-calendar .p-datepicker-calendar td');

    calendarCells.forEach((cell: Element) => {
      const daySpan = cell.querySelector('span');

      if (daySpan && !cell.classList.contains('p-datepicker-other-month')) {
        const dayNumber = parseInt(daySpan.textContent || '0');
        const dayStatus = this.dayStatusArray.find(item => item.day === dayNumber);

        daySpan.classList.remove('dia-ocupado', 'dia-parcial');
        daySpan.removeAttribute('data-tooltip');
        daySpan.removeAttribute('title');

        if (dayStatus) {
          switch (dayStatus.status) {
            case 'ocupado':
              daySpan.classList.add('dia-ocupado');
              daySpan.setAttribute('title', 'Sin disponibilidad de citas');
              break;
            case 'parcial':
              daySpan.classList.add('dia-parcial');
              break;
          }
        }
      }
    });
  }

  handleCloseAlertaValidacion($event: boolean) {
    this.openAlertaValidacion = $event;
    this.dataAlertaValidacion = null;
    if ($event) {
      this.openAlertaValidacion = false;
      if (this.tipoValidacion == 1) {
        this.confirmationReserva(this.horaSelected.reserva);
      }
      else {
        this.printConfirmation(this.horaSelected.reserva);
      }
    }
  }
}
