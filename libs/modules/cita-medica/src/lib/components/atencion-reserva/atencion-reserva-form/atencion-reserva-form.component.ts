import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';
import { forkJoin, lastValueFrom } from 'rxjs';
import { DatePipe } from '@angular/common';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import {
  AseguradosService, ConsultorioHorarioService, HorasService, InhabilitacionService, ParametricasService, ReporteService, ReservasService
} from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { CentroMedicoService, ConsultorioService, VigenciaService } from '@pgr-cns/services/vigencia';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { Inhabilitacion } from '@pgr-cns/models/cita-medica';
@Component({
  selector: 'pgr-cns-atencion-reserva-form',
  templateUrl: './atencion-reserva-form.component.html',
  styleUrls: ['./atencion-reserva-form.component.scss'],
})
export class AtencionReservaFormComponent implements OnInit, OnChanges {
  @Input() toggle = false;
  @Input() data: any;
  @Input() regionalId = 0;
  @Input() user: any;
  @Input() dataReprogramacion: any;
  @Output() onClosed = new EventEmitter();

  consultorioDisponible: any;
  personaImagen: any;
  imageToShow: any;
  isImageLoading!: boolean;
  asignacionMedicoId = 0;
  dataForm: FormGroup = this.fb.group({});
  title = 'Detalle Reserva';
  asegurado: any;
  consultorio: any;
  regionales: any = [];
  centrosMedicos: any = [];
  consultorios: any = [];
  consultorioHorarios: any = [];
  horas: any = [];
  estadosReserva: any = [];
  estadosReservaFilter: any = [];
  asegurados: any = [];
  centroMedicoReserva: any;
  isTransferencia = false;
  isReconsulta = false;
  minDate: Date = new Date();
  dataAtencion: any;

  buttonSaveEstado = false;
  inhabilitaciones: Inhabilitacion[] = [];


  openFormReprogramacion = false;

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private centroMedicoService: CentroMedicoService,
    private consultorioService: ConsultorioService,
    private aseguradosService: AseguradosService,
    private horasService: HorasService,
    private reservasService: ReservasService,
    private parametricasService: ParametricasService,
    private pipe: DatePipe,
    private consultorioHorarioService: ConsultorioHorarioService,
    private reporteService: ReporteService,
    private vigenciaService: VigenciaService,
    private confirmationService: ConfirmationService,
    private inhabilitacionService: InhabilitacionService
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        if (this.regionalId > 0) {
          this.getCentrosMedicos();
        }
        if (this.data) {
          this.dataAtencion = null;
          this.setValueForm();
        }
      }
    }
  }

  ngOnInit(): void {
    this.buildForm();
    this.getDataDropdowns();
  }

  getDataDropdowns() {
    forkJoin([
      this.parametricasService.getEstadosReserva({}),
    ]).subscribe((allResult: any) => {
      this.estadosReserva = [
        ...allResult[0],
        ...[{ id: 100, descripcion: 'Reprogramación' }],
      ];
    });
  }

  async getCentrosMedicos() {
    this.centrosMedicos = await lastValueFrom(
      this.centroMedicoService.getAll({ ubicacionRegionalId: this.regionalId })
    );
    if (this.centrosMedicos.length > 0) {
      this.f.centroMedicoId.setValue(this.data.consultorioHorario?.centroMedicoId);
      if (this.f.centroMedicoId.value > 0) {
        this.getConsultorios();
      }
    } else {
      this.messageService.add({ severity: 'warn', summary: 'Alerta', detail: 'El centro médico no tiene consultorios configurados para realizar la transferencia' });
    }
  }

  onChangeCentroMedico() {
    this.consultorios = [];
    this.f.consultorioId.setValue(null);
    this.consultorioHorarios = [];
    this.f.consultorioHorarioId.setValue(null);
    this.horas = [];
    this.f.horaId.setValue(null);
    this.getConsultorios();
  }

  async getConsultorios() {
    this.consultorios = await lastValueFrom(
      this.consultorioService.getAll({
        centroMedicoId: this.dataForm.controls.centroMedicoId.value,
        isEspecialidad: true,
      })
    );
    this.f.consultorioId.enable()
    if (this.consultorios.length > 0) {
      if (this.data && this.isReconsulta) {
        this.f.consultorioId.setValue(this.data.consultorioHorario?.consultorioId);
        this.f.consultorioId.disable()
        this.getConsultorioHorarios();
      }
    } else {
      this.messageService.add({
        severity: 'warn',
        summary: 'Alerta',
        detail: 'El centro médico no tiene consultorios configurados para realizar la transferencia',
      });
    }
  }

  onChangeConsultorio() {
    this.consultorioHorarios = [];
    this.f.consultorioHorarioId.setValue(null);
    this.horas = [];
    this.f.horaId.setValue(null);
    this.getConsultorioHorarios();
  }

  async getConsultorioHorarios() {
    this.consultorioHorarios = await lastValueFrom(this.consultorioHorarioService.getByFecha({
      consultorioId: this.f.consultorioId.value,
      fecha: this.pipe.transform(this.f.fechaReserva.value, 'yyyy-MM-dd'),
    }));

    if (this.consultorioHorarios.length > 0) {
      this.consultorioHorarios = this.consultorioHorarios.filter((x: any) => x.medicoUsuarioId == this.user?.sub).map((x: any) => {
        x.horario_descripcion = `${x.medicoUsuario.nombres}  [${x.horario.horaInicioDetalle} - ${x.horario.horaFinDetalle}]`;
        return x;
      }
      );
      if (this.isReconsulta) {
        this.f.consultorioHorarioId.setValue(this.data.consultorioHorarioId);
      } else {
        this.f.consultorioHorarioId.setValue(this.consultorioHorarios[0].id);
      }
    }
    else {
      this.messageService.add({ severity: 'warn', summary: 'Alerta', detail: 'No se encontraron medicos disponibles para esta fecha' });
    }
    if (this.f.consultorioHorarioId.value > 0) {
      this.getHoras();
      this.getInhabilitacion();
    }
  }

  onChangeConsultorioHorario() {
    this.horas = [];
    this.f.horaId.setValue(null);
    this.getHoras();
    this.getInhabilitacion();

  }


  async getHoras() {
    this.horas = await this.horasService.getHorasReconsultasAtencion(
      this.dataForm.controls.consultorioHorarioId.value,
      {
        fechaReserva: this.pipe.transform(this.f.fechaReserva.value, 'yyyy-MM-dd'),
      }
    );
    if (this.horas) {
      this.horas = this.horas.filter((x: any) => x.horarioValido == true && x.inhabilitado == false);
    } else {
      this.messageService.add({ severity: 'warn', summary: 'Alerta', detail: 'El consultorio no tiene horarios disponibles' });
    }
  }

  async getInhabilitacion() {
    const inhs = this.consultorioHorarios.find((w: any) => w.id == this.f.consultorioHorarioId.value);
    this.inhabilitaciones = await lastValueFrom(this.inhabilitacionService.getInhabilitacionesMedico(
      {
        centroMedicoId: inhs.centroMedicoId,
        medicoUsuarioId: inhs.medicoUsuarioId,
        fecha: this.pipe.transform(this.f.fechaReserva.value, 'yyyy-MM-dd'),
        consultorioHorarioId: inhs.id
      }
    ));
  }


  buildForm() {
    this.dataForm = this.fb.group({
      id: [null],
      aseguradoId: [null, [Validators.required]],

      regionalId: [null, [Validators.required]],
      centroMedicoId: [null, [Validators.required]],
      consultorioId: [null, [Validators.required]],
      consultorioHorarioId: [null, [Validators.required]],
      horaId: [null, [Validators.required]],
      fechaReserva: [new Date(), [Validators.required]],

      estadoReservaId: [true],
      fuenteRegistroId: [3],
      observaciones: [''],
      medicoPersonaId: [0],
    });
  }

  setValueForm() {
    this.estadosReservaFilter = this.estadosReserva;
    if (this.data.estadoReservaId == 2) {
      this.estadosReservaFilter = this.estadosReserva.filter((x: any) => (x.id == 3 || x.id == 4));
    } else {
      this.estadosReservaFilter = this.estadosReserva.filter((x: any) => (x.id == 2 || x.id == 3 || x.id == 4));
    }
    this.dataForm.controls.centroMedicoId.setValue(this.data.consultorioHorario?.centroMedicoId);

    this.dataForm.setValue({
      id: this.data.id,
      aseguradoId: this.data.noAseguradoId > 0 ? 0 : this.data.aseguradoId,
      regionalId: 0,
      centroMedicoId: this.data.consultorioHorario.centroMedicoId,
      consultorioId: this.data.consultorioHorario.consultorioId,
      consultorioHorarioId: this.data.consultorioHorarioId,
      horaId: 0,
      fechaReserva: new Date(),

      estadoReservaId: this.data.estadoReservaId,
      fuenteRegistroId: 3,
      observaciones: '',
      medicoPersonaId: 0,
    });
    if (this.f.estadoReservaId.value == 3 || this.f.estadoReservaId.value == 4 || this.f.estadoReservaId.value == 1) {
      this.f.estadoReservaId.disable();
    }
  }

  saveData() {
    if (!this.dataForm.valid) {
      this.dataForm.markAllAsTouched();
      return;
    }
    this.dataForm.disable();
    switch (this.f.estadoReservaId.value) {
      case 5:
        this.addTransferencia();
        break;
      case 100:
        this.addReconsulta();
        break;
      default:
        if (this.f.estadoReservaId.value == 4) {
          this.confirmationService.confirm({
            message: `Esta seguro  de asignar el estado de Inasistencia al Paciente?`,
            header: 'ALERTA DE RESERVAS',
            icon: 'pi pi-info-circle',
            acceptLabel: 'Si',
            accept: () => { this.updEstadoReserva(); },
            rejectLabel: 'No',
            reject: () => { return; },
          });
        } else {
          this.updEstadoReserva();
        }
        break;
    }
  }

  saveEstado() {
    if (!this.dataForm.valid) {
      this.dataForm.markAllAsTouched();
      return;
    }
    this.dataForm.disable();
    this.confirmationService.confirm({
      message: `Esta seguro de cambiar de estado?`,
      header: 'ALERTA DE RESERVAS',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => { this.updEstadoReserva(); },
      rejectLabel: 'No',
      reject: () => { return; },
    });
  }


  saveReprogramacion() {
    if (!this.dataForm.valid) {
      this.dataForm.markAllAsTouched();
      return;
    }
    this.dataForm.disable();
    if (this.isReconsulta) {
      this.addReconsulta();
    }
    if (this.isTransferencia) {
      this.addTransferencia();
    }
  }

  async addReconsulta() {
    const data = {
      referenciaId: this.data?.id,
      fechaReserva: this.pipe.transform(this.f.fechaReserva.value, 'yyyy-MM-dd'),
      horaId: this.f.horaId.value,
      consultorioHorarioId: this.f.consultorioHorarioId.value
    };

    this.reservasService.postReconsulta(data).subscribe({
      next: (x: any) => {
        this.close(true);
        this.messageService.add({ severity: 'success', summary: '¡Registro exitoso!', detail: 'Se guardo correctamente' });
        const msj = this.dataAtencion?.mensaje != null ? this.dataAtencion?.mensaje : "No se pudo verificar la fuente de pago.";
        this.confirmationService.confirm({
          message: x.estadoReservaId == 1 ? `<br>Debe pasar por vigencia de derechos para la confirmación de su atención<br><br>  - ${msj}` : 'Su reconsulta fue programada con exito',
          header: 'Confirmación de Reconsulta',
          icon: 'pi pi-info-circle',
          rejectVisible: false,
          acceptLabel: 'Aceptar',
          accept: () => {
            return;
          },
        });
      },
      error: () => {
        this.dataForm.enable();
        this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'No se pudo guardar el registro' });
      },
      complete: () => {
        this.dataForm.enable();
      },
    });
  }

  async addTransferencia() {
    const data = {
      fechaReserva: this.f.fechaReserva.value,
      observaciones: this.f.observaciones.value,
      horaId: this.f.horaId.value,
      aseguradoId: this.f.aseguradoId.value.aseguradoId,
      consultorioHorarioId: this.f.consultorioHorarioId.value,
      medicoPersonaId: 0,
      estadoReservaId: 1,
      fuenteRegistroId: 3,
      tipoReserva: 4,
      asegurado: this.data.asegurado,
    };
    this.reservasService.post(data).subscribe({
      next: (x: any) => {
        this.close(true);
        this.messageService.add({ severity: 'success', summary: '¡Registro exitoso!', detail: 'Se edito correctamente' });
        this.print(x);
      },
      error: () => {
        this.dataForm.enable();
        this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'No se pudo editar el registro' });
      },
      complete: () => {
        this.dataForm.enable();
      },
    });
  }

  async updEstadoReserva() {
    const data = {
      estadoReservaId: this.f.estadoReservaId.value,
      ubicacionRegionalId: this.regionalId,
    };
    this.reservasService.putEstado(this.f.id.value, data).subscribe({
      next: () => {
        this.close(true);
        this.messageService.add({ severity: 'success', summary: '¡Registro exitoso!', detail: 'Se edito correctamente' });
      },
      error: () => {
        this.dataForm.enable();
        this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'No se pudo editar el registro' });
      },
      complete: () => {
        this.dataForm.enable();
      },
    });
  }

  close(type: boolean) {
    this.buttonSaveEstado = this.isTransferencia = this.isReconsulta = false;
    this.dataForm.enable();
    this.dataForm.reset();
    this.inhabilitaciones = [];
    this.toggle = false;
    this.buildForm();
    this.onClosed.emit(type);
  }

  get f() {
    return this.dataForm.controls;
  }

  async searchAsegurados(event: any) {
    this.asegurados = await this.aseguradosService.getAll(
      event.target.value,
      true
    );
  }

  transferencia() {
    this.horas = [];
    this.isTransferencia = true;
    this.isReconsulta = false;
    this.title = "Registrar Transferencia";
    this.f.consultorioId.enable();
    this.f.consultorioHorarioId.enable();
  }

  reconsulta() {
    this.dataAtencion = null;
    this.getDataAtencion(this.data.aseguradoId);
    this.horas = [];
    this.isReconsulta = true;
    this.isTransferencia = false;
    this.title = "Detalle Programación";
    this.f.centroMedicoId.setValue(this.data.consultorioHorario?.centroMedicoId);
    this.getConsultorios();
  }

  assignSchedule(id: number) {
    this.dataForm.controls['horaId'].setValue(id);
    this.horas = this.horas.map((x: any) => {
      if (x.selected) {
        x.selected = false;
      }
      this.asignacionMedicoId = x.asignacionMedicoId;
      return x;
    });
    this.horas.find((d: any) => d.id == id).selected = true;
  }

  print(data: any) {
    this.reporteService.print(data);
  }

  async getDataAtencion(aseguradoId: number) {
    this.dataAtencion = await lastValueFrom(this.vigenciaService.postVerificarAtencion({ aseguradoId: aseguradoId }));
  }

  getMesDescripcion(mes: number) {
    switch (mes) {
      case 1: return 'ENERO';
      case 2: return 'FEBRERO';
      case 3: return 'MARZO';
      case 4: return 'ABRIL';
      case 5: return 'MAYO';
      case 6: return 'JUNIO';
      case 7: return 'JULIO';
      case 8: return 'AGOSTO';
      case 9: return 'SEPTIEMBRE';
      case 10: return 'OCTUBRE';
      case 11: return 'NOVIEMBRE';
      case 12: return 'DICIEMBRE';
      default: return '';
    }

  }

  updateEstado() {
    this.buttonSaveEstado = true;
    this.f.estadoReservaId.enable();
  }

  reprogramar() {
    this.dataReprogramacion = {
      ...this.dataReprogramacion,
      reserva: this.data,
    };
    this.openFormReprogramacion = true;
  }

  handleCloseReprogramacion($event: boolean) {
    this.openFormReprogramacion = $event;
    if ($event) {
      this.close(true);
      this.openFormReprogramacion = false;
    }
  }
}
