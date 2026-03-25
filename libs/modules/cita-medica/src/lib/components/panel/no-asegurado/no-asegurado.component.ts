import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { NoAseguradoService } from '@pgr-cns/services/cita-medica';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'pgr-cns-no-asegurado',
  templateUrl: './no-asegurado.component.html',
  styleUrls: ['./no-asegurado.component.scss']
})
export class NoAseguradoComponent implements OnInit, OnChanges {
  @Input() toggle = false;
  @Output() onClosed = new EventEmitter();
  @Output() onSucces = new EventEmitter();

  consultorioDisponible: any;
  personaImagen: any;
  imageToShow: any;
  isImageLoading!: boolean;
  asignacionMedicoId = 0;
  dataForm: FormGroup = this.fb.group({});
  title = 'Registro Atención Particular';
  user: any;
  asegurado: any;
  consultorio: any;
  regionales: any = [];
  extensiones: any = [
    { id: "LP", descripcion: "La Paz" },
    { id: "CB", descripcion: "Cochabamba" },
    { id: "SC", descripcion: "Santa Cruz" },
    { id: "OR", descripcion: "Oruro" },
    { id: "PT", descripcion: "Potosi" },
    { id: "CH", descripcion: "Chuquisaca" },
    { id: "TJ", descripcion: "Tarija" },
    { id: "BE", descripcion: "Beni" },
    { id: "PA", descripcion: "Pando" },
    { id: "EX", descripcion: "Extranjero" }
  ];
  paramSexo: any = [
    { id: 1, descripcion: "Masculino" },
    { id: 2, descripcion: "Femenino" },
    { id: 3, descripcion: "Indefinido" },
  ];

  paramTipoRegistro: any = [
    { id: 1, descripcion: "Atención Particular" },
    { id: 2, descripcion: "Convenio" },
  ];
  maxDate: Date = new Date();

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private noAseguradoService: NoAseguradoService,
    private datePipe: DatePipe,

  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        this.buildForm();
        this.title = 'Registro Atención Particular';
      }
    }
  }

  ngOnInit(): void {
    this.buildForm();
  }

  buildForm() {
    this.dataForm = this.fb.group({
      noAseguradoId: [0],
      nombres: [null, [Validators.required]],
      paterno: [null, [Validators.required]],
      materno: [null, [Validators.required]],
      documentoIdentidad: [null, [Validators.required]],
      extension: [null, [Validators.required]],
      sexo: [null, [Validators.required]],
      fechaNacimiento: [null, [Validators.required]],
      tipoRegistro: [null, [Validators.required]],
      direccion: [null],
      observacion: [null],
      celular: [null],
      correo: [null],
      estado: [1],
    });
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
    this.dataForm.controls.fechaNacimiento.setValue(this.datePipe.transform(this.f.fechaNacimiento.value, 'yyyy-MM-dd'));
    this.noAseguradoService.postByReserva(this.dataForm.value).subscribe({
      next: (x: any) => {
        this.succesSave(x);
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

  succesSave(noAseg: any) {
    this.dataForm.enable();
    this.dataForm.reset();
    this.toggle = false;
    this.buildForm();
    this.onSucces.emit(noAseg);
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

  blurPaterno() {
    if (this.f.paterno.value) {
      this.f.materno.removeValidators(Validators.required);
    } else {
      this.f.materno.setValidators(Validators.required);
    }
    this.f.materno.updateValueAndValidity();
  }

  blurMaterno() {
    if (this.f.materno.value) {
      this.f.paterno.removeValidators(Validators.required);
    } else {
      this.f.paterno.setValidators(Validators.required);
    }
    this.f.paterno.updateValueAndValidity();
  }
}
