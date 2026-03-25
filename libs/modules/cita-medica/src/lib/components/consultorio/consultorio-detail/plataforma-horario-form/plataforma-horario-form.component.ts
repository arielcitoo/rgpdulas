import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ConsultorioHorarioService, ConsultorioPlataformaHorarioService, HorarioService, PersonalService } from '@pgr-cns/services/cita-medica';
import { MessageService } from 'primeng/api';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-plataforma-horario-form',
  templateUrl: './plataforma-horario-form.component.html',
  styleUrls: ['./plataforma-horario-form.component.scss']
})
export class PlataformaHorarioFormComponent implements OnInit, OnChanges {
  @Input() consultorioId: number = 0;
  @Input() toggle: boolean = false;
  @Input() data: any;
  @Output() onClosed = new EventEmitter();

  consultorioDisponible: any;
  personaImagen: any;
  imageToShow: any;
  isImageLoading!: boolean;
  asignacionMedicoId: number = 0;
  dataForm: FormGroup = this.fb.group({});
  title: string = 'Asignación de horario plataforma';
  user: any;
  asegurado: any;
  consultorio: any;

  consultorioHorarios: any = [];
  personas: any = [];
  diasAtencion: any = [
    { descripcion: 'Lunes', value: 1 },
    { descripcion: 'Martes', value: 2 },
    { descripcion: 'Miercoles', value: 3 },
    { descripcion: 'Jueves', value: 4 },
    { descripcion: 'Viernes', value: 5 },
    { descripcion: 'Sabado', value: 6 },
    { descripcion: 'Domingo', value: 7 },
  ];

  minDate: Date = new Date();
  minDateFin: Date = this.minDate;

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private horarioService: HorarioService,
    private consultorioHorarioService: ConsultorioHorarioService,
    private plataformaHorarioService: ConsultorioPlataformaHorarioService,
    private datePipe: DatePipe,

  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        this.getDataDropdowns();
        if (this.data) {
          this.setValueForm();
          this.title = 'Editar Horario Inhabilitacion';
        } else {
          this.title = 'Asignación de horario plataforma';
        }
      }
    }
  }

  ngOnInit(): void {
    this.buildForm();
    this.getDataDropdowns();
  }

  getDataDropdowns() {
    forkJoin([this.consultorioHorarioService.getAll({ consultorioId: this.consultorioId })])
      .subscribe((allResult: any) => {
        this.consultorioHorarios = allResult[0];
        if (this.consultorioHorarios.length > 0) {
          this.consultorioHorarios = this.consultorioHorarios.map(
            (x: any) => {
              x.horario_descripcion = `${x.medicoUsuario?.nombres} - [${x.horario?.horaInicioDetalle} a ${x.horario?.horaFinDetalle}]`;
              return x;
            }
          );
        }
      });
  }

  onChangeConsultorioHorario() {
    if (this.f.consultorioHorarioId.value?.id > 0) {
      this.calculoFichas();
    }
  }

  buildForm() {
    this.dataForm = this.fb.group({
      id: [null],
      consultorioHorarioId: [null, [Validators.required]],
      diasAtencion: ['', [Validators.required]],
      horaInicioAtencion: [null, [Validators.required]],
      horaFinAtencion: [null, [Validators.required]],
      cantidadFichas: [null, [Validators.required]],
      estado: [true],
    });
  }

  setValueForm() {
    let fecha = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    let consultorioHorario = this.consultorioHorarios.find((x: any) => x.id == this.data.consultorioHorarioId);
    let inicioAtencion = Date.parse(`${fecha} ${this.data.inicioAtencion}`);
    let finAtencion = Date.parse(`${fecha} ${this.data.finAtencion}`);
    this.dataForm.setValue({
      id: this.data.id,
      consultorioHorarioId: consultorioHorario,
      diasAtencion: this.data.diasAtencion,
      horaInicioAtencion: new Date(inicioAtencion),
      horaFinAtencion: new Date(finAtencion),
      cantidadFichas: this.data.cantidadFichas,
      estado: this.data.estado,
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
    let data = {
      consultorioHorarioId: this.f.consultorioHorarioId.value.id,
      diasAtencion: this.f.diasAtencion.value,
      horaInicioAtencion: this.f.horaInicioAtencion.value.getHours() + ':' + this.f.horaInicioAtencion.value.getMinutes(),
      horaFinAtencion: this.f.horaFinAtencion.value.getHours() + ':' + this.f.horaFinAtencion.value.getMinutes(),
      cantidadFichas: this.f.cantidadFichas.value,
      estado: this.f.estado.value,

    };
    this.plataformaHorarioService.post(data).subscribe({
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
    let data = {
      consultorioHorarioId: this.f.consultorioHorarioId.value.id,
      diasAtencion: this.f.diasAtencion.value,
      horaInicioAtencion: this.f.horaInicioAtencion.value.getHours() + ':' + this.f.horaInicioAtencion.value.getMinutes(),
      horaFinAtencion: this.f.horaFinAtencion.value.getHours() + ':' + this.f.horaFinAtencion.value.getMinutes(),
      cantidadFichas: this.f.cantidadFichas.value,
      estado: this.f.estado.value,
    };
    this.plataformaHorarioService.put(this.f.id.value, data).subscribe({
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

  onChangeFechaFin() {
    this.f.fechaFin.setValue(null);
    this.f.fechaFin.removeValidators(Validators.required);
    if (this.f.isFechaFin.value) {
      this.f.fechaFin.addValidators(Validators.required);
    }
    this.f.fechaFin.updateValueAndValidity();
  }

  onSelectFechaInicio() {
    this.minDateFin = this.f.fechaInicio.value;
  }

  async calculoFichas() {
    if (this.f.consultorioHorarioId.value.horario?.intervalo > 0 && this.f.horaInicioAtencion.value && this.f.horaFinAtencion.value) {
      let dataFichas = {
        horaInicio: this.f.horaInicioAtencion.value.getHours() + ':' + this.f.horaInicioAtencion.value.getMinutes(),
        horaFin: this.f.horaFinAtencion.value.getHours() + ':' + this.f.horaFinAtencion.value.getMinutes(),
        intervalo: this.f.consultorioHorarioId.value.horario?.intervalo
      };
      let cantidadFichas = await lastValueFrom(this.horarioService.getCalculoFichas(dataFichas));
      this.f.cantidadFichas.setValue(cantidadFichas);
    }
  }
}
