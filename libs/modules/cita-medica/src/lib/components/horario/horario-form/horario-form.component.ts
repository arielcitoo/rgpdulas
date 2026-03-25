import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HorarioService } from '@pgr-cns/services/cita-medica';
import { CentroMedicoService } from '@pgr-cns/services/vigencia';
import { MenubarService, UbicacionService } from '@pgr-cns/shared/components';
import { MessageService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-horario-form',
  templateUrl: './horario-form.component.html',
  styleUrls: ['./horario-form.component.scss'],
})
export class HorarioFormComponent implements OnInit, OnChanges {
  @Input() toggle: boolean = false;
  @Input() data: any;
  @Input() params: any;
  @Output() onClosed = new EventEmitter();

  consultorioDisponible: any;
  personaImagen: any;
  imageToShow: any;
  isImageLoading!: boolean;
  asignacionMedicoId: number = 0;
  dataForm: FormGroup = this.fb.group({});
  title: string = 'Nuevo Horario';
  user: any;
  asegurado: any;
  consultorio: any;
  regionales: any = [];
  centrosMedicos: any = [];
  

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private ubicacionService: UbicacionService,
    private centroMedicoService: CentroMedicoService,
    private horarioService: HorarioService,
    private menuBarService: MenubarService,

  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        if (this.data) {
          this.setValueForm();
          this.title = 'Editar Horario';
        } else {
          this.getRegional();
          this.title = 'Nuevo Horario';
        }
      }
    }
    if ('params' in changes) {
      if (this.params) {
        this.getRegional();
      }
    }
  }

  ngOnInit(): void {
    this.buildForm();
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
    this.f.regionalId.setValue(this.regionales.length > 1 ? null : this.regionales[0].id);
    if (this.f.regionalId.value > 0) {
      this.getCentrosMedicos();
    }
  }

  onChangeRegional() {
    this.getCentrosMedicos();
  }

  async getCentrosMedicos() {
    this.centrosMedicos = await lastValueFrom(this.centroMedicoService.getAll({ ubicacionRegionalId: this.dataForm.controls.regionalId.value }));
    this.centrosMedicos = this.menuBarService.hideOptions(
      'centroMedico',
      this.centrosMedicos,
      'id',
      this.params,
      null
    );
    this.f.centroMedicoId.setValue(this.centrosMedicos.length > 1 ? null : this.centrosMedicos[0].id);
  }

  buildForm() {
    this.dataForm = this.fb.group({
      id: [null],
      regionalId: [null, [Validators.required]],
      centroMedicoId: [null, [Validators.required]],
      descripcion: [null, Validators.required],
      intervalo: [null, [Validators.required]],
      horaInicio: [null, [Validators.required]],
      horaFin: [null, [Validators.required]],
      cantidadFichas: [null, [Validators.required]],
      estado: [true],
      fichasAutomaticas: [true],
      pacientesPorHora:[1]
    });
    this.f.cantidadFichas.disable();
  }

  setValueForm() {
    this.dataForm.setValue({
      id: this.data.id,
      regionalId: 0,
      centroMedicoId: 0,
      descripcion: this.data.descripcion,
      intervalo: this.data.intervalo,
      horaInicio: this.data.horaInicioDetalle,
      horaFin: this.data.horaFinDetalle,
      cantidadFichas: this.data.numeroFichas,
      estado: this.data.estado,
      fichasAutomaticas: true,
      pacientesPorHora: this.data.pacientesPorHora
    });
    this.f.cantidadFichas.disable();
  }

  saveData() {
    if (!this.dataForm.valid) {
      this.dataForm.markAllAsTouched();
      return;
    }
    this.dataForm.disable();
    if (this.title.indexOf('Nuevo') > -1) this.add();
    else this.edit();
  }

  async add() {
    const data = {
      regionalId: this.f.regionalId.value,
      centroMedicoId: this.f.centroMedicoId.value,
      descripcion: this.f.descripcion.value,
      intervalo: this.f.intervalo.value,
      horaInicio: this.f.horaInicio.value.getHours() + ':' + this.f.horaInicio.value.getMinutes(),
      horaFin: this.f.horaFin.value.getHours() + ':' + this.f.horaFin.value.getMinutes(),
      cantidadFichas: this.f.cantidadFichas.value,
      pacientesPorHora: this.f.pacientesPorHora.value
    };
    if (this.f.fichasAutomaticas.value) {
      this.horarioService.post(data).subscribe({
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
    } else {
      this.horarioService.postSimple(data).subscribe({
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
  }

  async edit() {
    const data = {
      descripcion: this.f.descripcion.value,
      estado: this.f.estado.value,
    };
    this.horarioService.put(this.f.id.value, data).subscribe({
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

  async calculoFichas() {
    if (this.f.fichasAutomaticas.value && this.f.intervalo.value > 0 && this.f.horaInicio.value && this.f.horaFin.value) {
      const dataFichas = {
        horaInicio: this.f.horaInicio.value.getHours() + ':' + this.f.horaInicio.value.getMinutes(),
        horaFin: this.f.horaFin.value.getHours() + ':' + this.f.horaFin.value.getMinutes(),
        intervalo: this.f.intervalo.value
      };
      let cantidadFichas = await lastValueFrom(this.horarioService.getCalculoFichas(dataFichas));
      if (this.f.pacientesPorHora.value > 1) {
        cantidadFichas = Number(cantidadFichas) * this.f.pacientesPorHora.value;
      }
      this.f.cantidadFichas.setValue(cantidadFichas);
    }
  }
}
