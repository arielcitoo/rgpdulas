import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HorarioService, HorasService } from '@pgr-cns/services/cita-medica';
import { MessageService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-horas-by-horario-form',
  templateUrl: './horas-by-horario-form.component.html',
  styleUrls: ['./horas-by-horario-form.component.scss']
})
export class HorasByHorarioFormComponent implements OnInit {
  @Input() toggle: boolean = false;
  @Input() horario: any;
  @Input() params: any;
  @Output() onClosed = new EventEmitter();

  consultorioDisponible: any;
  personaImagen: any;
  imageToShow: any;
  isImageLoading!: boolean;
  asignacionMedicoId: number = 0;
  dataForm: FormGroup = this.fb.group({});
  title: string = 'Nuevas Horas';
  user: any;
  asegurado: any;
  consultorio: any;
  regionales: any = [];
  centrosMedicos: any = [];

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private horarioService: HorarioService,
    private horasService: HorasService,
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        if (this.horario) {
          this.setValueForm();
          // this.title = 'Editar Horario';
        } else {
          // this.title = 'Nuevo Horario';
        }
      }
    }
  }

  ngOnInit(): void {
    this.buildForm();
  }

  buildForm() {
    this.dataForm = this.fb.group({
      horarioId: [null],
      horaInicio: [null, [Validators.required]],
      horaFin: [null, [Validators.required]],
      cantidadFichas: [null, [Validators.required]],
    });
    this.f.cantidadFichas.disable();
  }

  setValueForm() {
    this.dataForm.setValue({
      horarioId: this.horario.horarioId,
      horaInicio: this.horario.horaInicio,
      horaFin: this.horario.horaFin,
      cantidadFichas: this.horario.cantidadFichas
    });
    this.f.cantidadFichas.disable();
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
    let data = {
      horarioId: this.horario.id,
      horaInicio: this.f.horaInicio.value.getHours() + ':' + this.f.horaInicio.value.getMinutes(),
      horaFin: this.f.horaFin.value.getHours() + ':' + this.f.horaFin.value.getMinutes(),
    };
    this.horasService.postByHorario(data).subscribe({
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

  async calculoFichas() {
    if (this.f.horaInicio.value && this.f.horaFin.value) {
      let dataFichas = {
        horaInicio: this.f.horaInicio.value.getHours() + ':' + this.f.horaInicio.value.getMinutes(),
        horaFin: this.f.horaFin.value.getHours() + ':' + this.f.horaFin.value.getMinutes(),
        intervalo: this.horario.intervalo
      };
      let cantidadFichas = await lastValueFrom(this.horarioService.getCalculoFichas(dataFichas));
      this.f.cantidadFichas.setValue(cantidadFichas);
    }
  }
}
