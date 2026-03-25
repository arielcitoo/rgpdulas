import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AdscripcionService, CentroMedicoService, ConsultorioService, } from '@pgr-cns/services/vigencia';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { LocalStorageService } from '@pgr-cns/shared/components';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AseguradoService } from '@pgr-cns/services/vigencia';
@Component({
  selector: 'pgr-cns-asegurado-consultorio-form',
  templateUrl: './asegurado-consultorio-form.component.html',
  styleUrls: ['./asegurado-consultorio-form.component.scss']
})
export class AseguradoConsultorioFormComponent implements OnInit, OnChanges {
  @Input() toggle = false;
  @Input() asegurado: any;
  @Input() adscripcion: any;
  @Output() onClosed = new EventEmitter();

  consultorioDisponible: any;
  personaImagen: any;
  imageToShow: any;
  isImageLoading!: boolean;
  asignacionMedicoId = 0;
  dataForm: FormGroup = this.fb.group({});
  title = 'Asignar Consultorio';
  user: any;
  horas: any = [];
  params: any;
  regionalId = 0;
  centroMedicoId = 0;
  minDate: Date = new Date();
  centroMedico: any;
  centrosMedicos: any = [];
  consultorio: any;
  consultorios: any = [];

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private centroMedicoService: CentroMedicoService,
    private consultorioService: ConsultorioService,
    private localStorage: LocalStorageService,
    private aseguradoService: AseguradoService,
    private adscripcionService: AdscripcionService

  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        this.f.centroMedicoId.disable();
        if (this.asegurado?.consultorioId > 0) {
          this.title = 'Cambiar Consultorio';
          this.onChangeCentroMedico();
        } else {
          this.title = 'Asignar Consultorio';
        }
        if (this.adscripcion && this.adscripcion.consultorio) {
          this.f.consultorioId.setValue(this.adscripcion.consultorioId);
        }
      }
    }
    if ('asegurado' in changes) {
      if (this.asegurado) {
        this.buildForm();
      }
    }
  }

  ngOnInit(): void {
    const keyParam = 'Adscripción de Consultorios';
    this.params = this.localStorage.getKey(keyParam);
    this.params = this.params ? JSON.parse(this.params) : null;
    if (this.params) {
      const regionales = this.params.data.find((item: any) => item.nombre == 'regional');
      if (regionales) {
        this.regionalId = Number(regionales.valores[0].valor);
      }
      const centros = this.params.data.find((item: any) => item.nombre == 'centroMedico');
      if (centros) {
        this.centroMedicoId = Number(centros.valores[0].valor);
      }
    }
    this.buildForm();
    this.getCentrosMedicos();
  }

  async getCentrosMedicos() {
    this.f.centroMedicoId.enable();
    if (this.centrosMedicos.length == 0) {
      this.centrosMedicos = await lastValueFrom(this.centroMedicoService.getAll({ ubicacionRegionalId: this.regionalId }));
    }
    if (this.centrosMedicos.length > 0 && this.asegurado?.centroMedicoId > 0) {
      this.f.centroMedicoId.setValue(this.asegurado?.centroMedicoId);
      this.f.centroMedicoId.disable();
    }
    if (this.f.centroMedicoId.value > 0) {
      this.getConsultorios();
    }
  }

  onChangeCentroMedico() {
    this.consultorios = [];
    this.getConsultorios();
    this.f.consultorioId.setValue(null);
  }

  async getConsultorios() {
    if (this.consultorios.length == 0) {
      this.consultorios = await lastValueFrom(this.consultorioService.getAdscripcion({ centroMedicoId: this.dataForm.controls.centroMedicoId.value, search: '' }));
    }
    if (this.consultorios.length > 0 && this.asegurado?.consultorioId > 0) {
      this.f.consultorioId.setValue(this.asegurado?.consultorioId);
    }
    if (this.consultorios.length == 0) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Alerta',
        detail: 'El centro médico no tiene consultorios configurados',
      });
    }
  }

  buildForm() {
    this.dataForm = this.fb.group({
      centroMedicoId: [this.centroMedicoId, [Validators.required]],
      consultorioId: [null, [Validators.required]],
      observacion: [''],
    });
  }

  setValueForm() {
    this.dataForm.setValue({
      centroMedicoId: this.asegurado.centroMedicoId,
      consultorioId: this.asegurado.consultorioId,
      observacion: ''
    });
  }

  saveData() {
    if (!this.dataForm.valid) {
      this.dataForm.markAllAsTouched();
      return;
    }
    this.dataForm.disable();
    this.edit();
  }

  async edit() {
    const data = {
      grupoFamiliarId: this.asegurado.grupoFamiliarId,
      centroMedicoId: this.f.centroMedicoId.value,
      consultorioId: this.f.consultorioId.value,
      ubicacionRegionalId: this.asegurado.ubicacionRegionalId,
      observacion: this.f.observacion.value,
    };
    this.adscripcionService.post(data).subscribe({
      next: (x: any) => {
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

  onChangeConsultorio() {
    this.f.observacion.setValidators(null);
    if (this.f.consultorioId.value != this.adscripcion?.consultorioId && this.adscripcion?.consultorioId > 0) {
      this.f.observacion.setValidators(Validators.required);
    }
    this.f.observacion.updateValueAndValidity();
  }
}
