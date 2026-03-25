import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CentroMedicoService, ParametricasService } from '@pgr-cns/services/vigencia';
import { MenubarService, UbicacionService } from '@pgr-cns/shared/components';
import { MessageService } from 'primeng/api';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'pgr-cns-ubicacion-form',
  templateUrl: './ubicacion-form.component.html',
  styleUrls: ['./ubicacion-form.component.scss']
})
export class UbicacionFormComponent implements OnInit {
  @Input() toggle: boolean = false;
  @Input() data: any;
  @Output() onClosed = new EventEmitter();
  consultorioDisponible: any;
  personaImagen: any;
  imageToShow: any;
  isImageLoading!: boolean;
  asignacionMedicoId: number = 0;
  dataForm: FormGroup = this.fb.group({});
  title: string = 'Editar Ubicación';
  user: any;
  asegurado: any;
  consultorio: any;
  regionales: any = [];
  tiposCentroMedico: any = [];

  nivelAtencion: any = [
    { id: 1, descripcion: 'PRIMER NIVEL' },
    { id: 2, descripcion: 'SEGUNDO NIVEL' },
    { id: 3, descripcion: 'TERCER NIVEL' }
  ];

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private centroMedicoService: CentroMedicoService,
    private parametricasService: ParametricasService
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        if (this.data) {
          this.setValueForm();
          this.title = 'Editar Ubicación';
        }
      }
    }
  }

  ngOnInit(): void {
    this.getDataDropdowns();
    this.buildForm();
  }

  getDataDropdowns() {
    forkJoin([
      this.parametricasService.getTipoCentroMedico({}),
    ]).subscribe((allResult: any) => {
      this.tiposCentroMedico = allResult[0];
    });
  }

  buildForm() {
    this.dataForm = this.fb.group({
      id: [null],
      latitud: [null, Validators.required],
      longitud: [null, [Validators.required]],
      direccion: [null, [Validators.required]],
    });
  }

  setValueForm() {
    this.dataForm.setValue({
      id: this.data.id,
      latitud: this.data.latitud,
      longitud: this.data.longitud,
      direccion: this.data.direccion,
    });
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
    let data = {
      centroMedicoId: this.f.centroMedicoId.value,
      descripcion: this.f.descripcion.value,
      abreviatura: this.f.abreviatura.value,
      estado: true,
    };
    this.centroMedicoService.post(data).subscribe({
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
    this.centroMedicoService.putUbicacion(this.f.id.value, this.dataForm.value).subscribe({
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
}
