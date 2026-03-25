import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AseguradoService } from '@pgr-cns/services/vigencia';

@Component({
  selector: 'pgr-cns-asegurado-referencias-form',
  templateUrl: './asegurado-referencias-form.component.html',
  styleUrls: ['./asegurado-referencias-form.component.scss']
})
export class AseguradoReferenciasFormComponent implements OnInit, OnChanges {
  @Input() toggle: boolean = false;
  @Input() asegurado: any;
  @Output() onClosed = new EventEmitter();

  consultorioDisponible: any;
  personaImagen: any;
  imageToShow: any;
  isImageLoading!: boolean;
  asignacionMedicoId: number = 0;
  dataForm: FormGroup = this.fb.group({});
  title: string = 'Actualizar Referencias';
  user: any;
  horas: any = [];
  params: any;
  regionalId: number = 0;
  centroMedicoId: number = 0;
  minDate: Date = new Date();
  centroMedico: any;
  centrosMedicos: any = [];
  consultorio: any;
  consultorios: any = [];

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private aseguradoService: AseguradoService,
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {

      }
    }
    if ('asegurado' in changes) {
      if (this.asegurado) {
        this.buildForm();
      }
    }
  }

  ngOnInit(): void {
    this.buildForm();
  }

  buildForm() {
    this.dataForm = this.fb.group({
      correo: [this.asegurado?.emailPersona, [Validators.required]],
      celular: [this.asegurado?.celular, [Validators.required]],
    });
  }

  setValueForm() {
    this.dataForm.setValue({
      correo: this.asegurado?.emailPersona,
      celular: this.asegurado?.celular,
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
    let data = {
      personaId: this.asegurado?.personaId,
      email: this.f.correo.value,
      celular: this.f.celular.value,
    };
    this.aseguradoService.postReferencias(data).subscribe({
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
}
