import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';
import { DatePipe } from '@angular/common';
import { ConsultorioHorarioService, HorasService, ReporteService, ReservasService, } from '@pgr-cns/services/cita-medica';
import { LocalStorageService } from '@pgr-cns/shared/components';
import { ConsultorioService } from '@pgr-cns/services/vigencia';

@Component({
  selector: 'pgr-cns-reserva-vigencia-form',
  templateUrl: './reserva-vigencia-form.component.html',
  styleUrls: ['./reserva-vigencia-form.component.scss']
})
export class ReservaVigenciaFormComponent implements OnInit, OnChanges {
  @Input() toggle: boolean = false;
  @Input() data: any;
  @Input() asegurado: any;
  @Input() tipoReserva: any;
  @Output() onClosed = new EventEmitter();

  consultorioDisponible: any;
  personaImagen: any;
  imageToShow: any;
  isImageLoading!: boolean;
  asignacionMedicoId: number = 0;
  dataForm: FormGroup = this.fb.group({});
  title: string = 'Nuevo Horario';
  user: any;
  consultorio: any;
  consultorios: any = [];
  consultorioHorarios: any = [];
  horas: any = [];
  params: any;
  regionalId: number = 0;
  centroMedicoId: number = 0;
  minDate: Date = new Date();
  idConsultorios: any = [];

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private consultorioService: ConsultorioService,
    private horasService: HorasService,
    private reservasService: ReservasService,
    private localStorage: LocalStorageService,
    private pipe: DatePipe,
    private consultorioHorarioService: ConsultorioHorarioService,
    private reporteService: ReporteService

  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        this.getConsultorios();
        this.title = 'Nueva Reserva';
      }
    }
    if ('asegurado' in changes) {
      if (this.asegurado) {
        this.buildForm();
      }
    }
  }

  ngOnInit(): void {
    const keyParam = 'Vigencia del Asegurado';
    this.params = this.localStorage.getKey(keyParam);
    this.params = this.params ? JSON.parse(this.params) : null;
    if (this.params) {
      let regionales = this.params.data.find((item: any) => item.nombre == 'regional');
      if (regionales) {
        this.regionalId = Number(regionales.valores[0].valor);
      }
      let centros = this.params.data.find((item: any) => item.nombre == 'centroMedico');
      if (centros) {
        this.centroMedicoId = Number(centros.valores[0].valor);
      }
    }
    this.buildForm();
    this.getConsultorios();
  }

  async getConsultorios() {
    if (this.consultorios.length == 0) {
      let consultorioHorarios = await lastValueFrom(this.consultorioHorarioService.getByCentroMedico(
        { centroMedicoId: this.dataForm.controls.centroMedicoId.value }));
      if (consultorioHorarios.length > 0) {
        this.idConsultorios = consultorioHorarios.map((x: any) => {
          return x.consultorioId;
        });
        this.consultorios = await lastValueFrom(this.consultorioService.getByIds({
          ids: this.idConsultorios// , isEspecialidad: false
        })
        );
      } else {
        this.messageService.add({
          severity: 'warn',
          summary: 'Alerta',
          detail: 'El centro médico no tiene consultorios configurados para la reserva de fichas.',
        });
      }
    }

    if (this.asegurado.consultorioId > 0 && this.asegurado.centroMedicoId == this.centroMedicoId) {
      this.f.consultorioId.setValue(this.asegurado.consultorioId);
    } else {
      this.messageService.add({
        severity: 'warn',
        summary: 'Alerta',
        detail: 'El centro médico no tiene consultorios configurados para realizar la transferencia.',
      });
    }
    if (this.f.consultorioId.value > 0) {
      this.getConsultorioHorarios();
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
    this.consultorioHorarios = await lastValueFrom(this.consultorioHorarioService.getByFecha(
      {
        consultorioId: this.f.consultorioId.value,
        fecha: this.pipe.transform(this.f.fechaReserva.value, 'yyyy-MM-dd'),
      }));
    if (this.consultorioHorarios.length > 0) {
      this.consultorioHorarios = this.consultorioHorarios.map(
        (x: any) => {
          x.horario_descripcion = `${x.medicoUsuario.nombres}  [${x.horario.horaInicioDetalle} - ${x.horario.horaFinDetalle}]`;
          return x;
        }
      );
      this.f.consultorioHorarioId.setValue(this.consultorioHorarios[0].id);
    } else {
      this.messageService.add({
        severity: 'warn',
        summary: 'Alerta',
        detail: 'No se encontraron medicos disponibles para esta fecha',
      });
    }
    if (this.f.consultorioHorarioId.value > 0) {
      this.getHoras();
    }
  }

  onChangeConsultorioHorario() {
    this.horas = [];
    this.f.horaId.setValue(null);
    this.getHoras();

  }

  async getHoras() {
    this.horas = await this.horasService.getByConsultorioHorario(
      this.dataForm.controls.consultorioHorarioId.value,
      {
        fechaReserva: this.pipe.transform(
          this.f.fechaReserva.value,
          'yyyy-MM-dd'
        ),
        horaId: 0
      }
    );
    if (this.horas) {
      this.horas = this.horas.filter((x: any) => x.horarioValido == true);
    }
    // if (this.horas && this.data) {
    //   this.assignSchedule(this.data.horaId);
    // }
  }

  buildForm() {
    this.dataForm = this.fb.group({
      id: [null],
      aseguradoId: [this.asegurado?.aseguradoId, [Validators.required]],

      regionalId: [this.regionalId, [Validators.required]],
      centroMedicoId: [this.centroMedicoId, [Validators.required]],
      consultorioId: [null, [Validators.required]],
      consultorioHorarioId: [null, [Validators.required]],
      horaId: [null, [Validators.required]],
      fechaReserva: [new Date(), [Validators.required]],

      estadoReservaId: [true],
      fuenteRegistroId: [5],
      observaciones: [''],
      medicoPersonaId: [0],
      primeraAtencion: [false],

    });
  }

  setValueForm() {
    let fechaReserva = Date.parse(this.data.fechaReserva);
    this.data.asegurado.nombre_completo =
      this.data.asegurado.nombres + ' ' + this.data.asegurado.paterno + ' ' + this.data.asegurado.materno;
    this.dataForm.controls.centroMedicoId.setValue(this.data.consultorio.centroMedicoId);
    this.getConsultorios();

    this.dataForm.setValue({
      id: this.data.id,
      aseguradoId: this.data.asegurado,

      regionalId: 0,
      centroMedicoId: this.data.consultorio.centroMedicoId,
      consultorioId: this.data.consultorioHorario.consultorioId,
      consultorioHorarioId: this.data.consultorioHorarioId,
      horaId: 0,
      fechaReserva: new Date(fechaReserva),

      estadoReservaId: this.data.estadoReservaId,
      fuenteRegistroId: 5,
      observaciones: '',
      medicoPersonaId: 0,
    });
    this.getHoras();
    this.dataForm.controls.horaId.setValue(this.data.horaId);
  }

  saveData() {
    if (!this.dataForm.valid) {
      this.dataForm.markAllAsTouched();
      return;
    }
    this.dataForm.disable();
    this.add();
  }

  async add() {
    let cons;
    if (this.asegurado.consultorioId > 0) {
      cons = this.consultorios.find((x: any) => x.id == this.asegurado.consultorioId);
    }
    let data = {
      fechaReserva: this.f.fechaReserva.value,
      observaciones: this.f.observaciones.value,
      horaId: this.f.horaId.value,
      aseguradoId: this.f.aseguradoId.value,
      consultorioHorarioId: this.f.consultorioHorarioId.value,
      medicoUsuarioId: this.f.consultorioHorarioId.value?.medicoUsuario?.id,
      estadoReservaId: 2,
      fuenteRegistroId: 5,
      tipoReserva: this.f.primeraAtencion.value ? 1 : this.tipoReserva,
      asegurado: this.asegurado,
      consultorioAdscritoId: cons ? cons.id : 0,
      consultorioAdscrito: cons ? cons.descripcion : '',
      grupoFamiliarId: this.asegurado.grupoFamiliarId,
    };
    this.reservasService.post(data).subscribe({
      next: (x: any) => {
        this.close(true);
        this.messageService.add({
          severity: 'success',
          summary: '¡Registro exitoso!',
          detail: 'Se guardo correctamente',
        });
        this.print(x);
      },
      error: () => {
        this.dataForm.enable();
        this.messageService.add({
          severity: 'warn',
          summary: 'Error',
          detail: 'No se pudo guardar el registro',
        });
      },
      complete: () => {
        this.dataForm.enable();
      },
    });
  }

  close(type: boolean) {
    this.dataForm.enable();
    this.dataForm.reset();
    this.toggle = false;
    this.buildForm();
    this.onClosed.emit(type);
  }

  get f() {
    return this.dataForm.controls;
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
}
