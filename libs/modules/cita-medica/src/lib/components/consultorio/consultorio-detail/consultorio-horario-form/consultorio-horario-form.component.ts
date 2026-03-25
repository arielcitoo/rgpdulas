import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { ConsultorioHorarioService, HorarioService, PersonalService } from '@pgr-cns/services/cita-medica';
import { MessageService } from 'primeng/api';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'pgr-cns-consultorio-horario-form',
  templateUrl: './consultorio-horario-form.component.html',
  styleUrls: ['./consultorio-horario-form.component.scss'],
})
export class ConsultorioHorarioFormComponent implements OnInit, OnChanges {
  @Input() consultorioId = 0;
  @Input() centroMedicoId = 0;
  @Input() toggle = false;
  @Input() data: any;
  @Input() type = 0;
  @Output() onClosed = new EventEmitter();

  consultorioDisponible: any;
  personaImagen: any;
  imageToShow: any;
  isImageLoading!: boolean;
  asignacionMedicoId = 0;
  dataForm: FormGroup = this.fb.group({});
  title = 'Asignación horario';
  user: any;
  asegurado: any;
  consultorio: any;

  horarios: any = [];
  personas: any = [];
  diasAtencion: any = [
    { descripcion: 'Lunes', value: 1 },
    { descripcion: 'Martes', value: 2 },
    { descripcion: 'Miercoles', value: 3 },
    { descripcion: 'Jueves', value: 4 },
    { descripcion: 'Viernes', value: 5 },
    { descripcion: 'Sabado', value: 6 },
    { descripcion: 'Domingo', value: 0 },
  ];
  turnos: any = [
    { descripcion: 'Mañana', value: 1 },
    { descripcion: 'Tarde', value: 2 },
    { descripcion: 'Noche', value: 3 },
  ];

  minDate: Date = new Date();
  minDateFin: Date = new Date();

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private horarioService: HorarioService,
    private consultorioHorarioService: ConsultorioHorarioService,
    private personalService: PersonalService,
    private datePipe: DatePipe,

  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        if (this.data) {
          this.setValueForm();
          this.title = 'Editar Horario';
        } else {
          this.title = 'Asignación horario';
        }
      }
    }
    if ('centroMedicoId' in changes) {
      if (this.centroMedicoId > 0) {
        this.getDataDropdowns();
      }
    }
  }

  ngOnInit(): void {
    this.buildForm();
    if (this.centroMedicoId > 0) {
      this.getDataDropdowns();
    }
  }

  getDataDropdowns() {
    forkJoin([this.horarioService.getAll({ centroMedicoId: this.centroMedicoId })]).subscribe((allResult: any) => {
      this.horarios = allResult[0];
    });
  }

  onChangeHorario() { return; }

  buildForm() {
    this.dataForm = this.fb.group({
      id: [null],
      consultorioId: [null],
      horarioId: [null, [Validators.required]],
      fechaInicio: ['', [Validators.required]],
      fechaFin: [''],
      estado: [true],
      isFechaFin: [false],
      medicoPersonaId: [null, [Validators.required]],
      codigoProfesional: [''],
      diasAtencion: ['', [Validators.required]],
      observacion: [null],
      cantidadReconsultas: [0, [Validators.required, Validators.min(0)]],
      reconsultaValida: [false],
      turno: [null],
      abreviaturaActiva: [false],
      abreviatura: [null],
      limiteProgramacion: [false],
      reservasPermitidas: [0],
    });
  }

  setValueForm() {
    const fechaIni = Date.parse(this.data.fechaInicio);
    const fechaFin = Date.parse(this.data.fechaFin);
    const isFechaFin: boolean = this.data.fechaFin != null && this.data.fechaFin != undefined;
    const horario = this.horarios.find((x: any) => { return x.id == this.data.horarioId });
    this.dataForm.setValue({
      id: this.data.id,
      consultorioId: this.data.consultorioId,
      horarioId: horario != null ? horario : this.data?.horarioId,
      fechaInicio: new Date(fechaIni),
      fechaFin: new Date(fechaFin),
      estado: this.data.estado,
      isFechaFin: isFechaFin,
      medicoPersonaId: this.data.medicoUsuario,
      codigoProfesional: '',
      diasAtencion: this.data.diasAtencion,
      observacion: this.data.observacion,
      cantidadReconsultas: this.data.cantidadReconsultas ?? 0,
      reconsultaValida: this.data.reconsultaValida ?? false,
      turno: this.data.turno || null,
      abreviaturaActiva: this.data.abreviaturaActiva || false,
      abreviatura: this.data.abreviatura || null,
      limiteProgramacion: this.data.limiteProgramacion || false,
      reservasPermitidas: this.data.reservasPermitidas || 0,
    });
  }

  saveData() {
    if (!this.dataForm.valid) {
      this.dataForm.markAllAsTouched();
      return;
    }
    this.dataForm.disable();
    if (this.title.indexOf('Asignación') > -1) this.add();
    else this.edit();
  }

  async add() {
    const data = {
      consultorioId: this.consultorioId,
      centroMedicoId: this.centroMedicoId,
      horarioId: this.f.horarioId.value.id,
      fechaInicio: this.datePipe.transform(this.f.fechaInicio.value, 'yyyy-MM-dd'),
      fechaFin: this.f.isFechaFin.value ? this.datePipe.transform(this.f.fechaFin.value, 'yyyy-MM-dd') : null,
      diasAtencion: this.f.diasAtencion.value,
      codigoProfesional: this.f.codigoProfesional.value,
      observacion: this.f.observacion.value,
      medicoUsuario: this.f.medicoPersonaId.value,
      cantidadReconsultas: this.f.cantidadReconsultas.value,
      reconsultaValida: this.f.reconsultaValida.value,
      turno: this.f.turno.value,
      abreviaturaActiva: this.f.abreviaturaActiva.value,
      abreviatura: this.f.abreviatura.value,
      limiteProgramacion: this.f.limiteProgramacion.value,
      reservasPermitidas: this.f.reservasPermitidas.value,
    };
    this.consultorioHorarioService.post(data).subscribe({
      next: () => {
        this.close(true);
        this.messageService.add({
          severity: 'success',
          summary: '¡Registro exitoso!',
          detail: 'Se guardo correctamente',
        });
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

  async edit() {
    const data = {
      consultorioId: this.consultorioId,
      centroMedicoId: this.centroMedicoId,
      horarioId: this.f.horarioId.value.id != null ? this.f.horarioId.value.id : this.data?.horarioId,
      fechaInicio: this.datePipe.transform(this.f.fechaInicio.value, 'yyyy-MM-dd'),
      fechaFin: this.f.isFechaFin.value ? this.datePipe.transform(this.f.fechaFin.value, 'yyyy-MM-dd') : null,
      estado: this.f.estado.value,
      diasAtencion: this.f.diasAtencion.value,
      observacion: this.f.observacion.value,
      cantidadReconsultas: this.f.cantidadReconsultas.value,
      reconsultaValida: this.f.reconsultaValida.value,
      turno: this.f.turno.value,
      abreviaturaActiva: this.f.abreviaturaActiva.value,
      abreviatura: this.f.abreviatura.value,
      limiteProgramacion: this.f.limiteProgramacion.value,
      reservasPermitidas: this.f.reservasPermitidas.value,
    };
    this.consultorioHorarioService.put(this.f.id.value, data).subscribe({
      next: () => {
        this.close(true);
        this.messageService.add({
          severity: 'success',
          summary: '¡Registro exitoso!',
          detail: 'Se edito correctamente',
        });
      },
      error: () => {
        this.dataForm.enable();
        this.messageService.add({
          severity: 'warn',
          summary: 'Error',
          detail: 'No se pudo editar el registro',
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

  async searchResponsable(event: any) {
    this.personas = await this.personalService.getAll(event.target.value, true);
  }

  onChangeFechaFin() {
    this.f.fechaFin.setValue(null);
    this.f.fechaFin.removeValidators(Validators.required);
    if (this.f.isFechaFin.value) {
      this.f.fechaFin.addValidators(Validators.required);
    }
    this.f.fechaFin.updateValueAndValidity();
  }

  onSelectMedico() {
    const medico = this.f.medicoPersonaId.value;
    this.f.codigoProfesional.setValue(medico.codigoProfesional);
  }

  onSelectFechaInicio() {
    this.minDateFin = this.f.fechaInicio.value;
  }

  onChangeAbreviaturaActiva() {
    this.f.abreviatura.setValue(null);
    this.f.abreviatura.removeValidators(Validators.required);
    if (this.f.abreviaturaActiva.value) {
      this.f.abreviatura.addValidators(Validators.required);
    }
    this.f.abreviatura.updateValueAndValidity();
  }
}
