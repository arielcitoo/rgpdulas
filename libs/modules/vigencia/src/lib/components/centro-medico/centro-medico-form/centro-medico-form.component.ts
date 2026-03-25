import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { CentroMedicoService, ParametricasService } from '@pgr-cns/services/vigencia';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { MenubarService, UbicacionService } from '@pgr-cns/shared/components';
import { MessageService } from 'primeng/api';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-centro-medico-form',
  templateUrl: './centro-medico-form.component.html',
  styleUrls: ['./centro-medico-form.component.scss']
})
export class CentroMedicoFormComponent implements OnInit {
  @Input() toggle = false;
  @Input() data: any;
  @Input() params: any;
  @Output() onClosed = new EventEmitter();
  consultorioDisponible: any;
  personaImagen: any;
  imageToShow: any;
  isImageLoading!: boolean;
  asignacionMedicoId = 0;
  dataForm: FormGroup = this.fb.group({});
  title = 'Nuevo Centro Médico';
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
    private ubicacionService: UbicacionService,
    private centroMedicoService: CentroMedicoService,
    private menuBarService: MenubarService,
    private parametricasService: ParametricasService
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        if (this.data) {
          this.setValueForm();
          this.title = 'Editar Centro Médico';
        } else {
          this.getRegional();
          this.title = 'Nuevo Centro Médico';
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

  async getRegional() {
    this.regionales = await lastValueFrom(this.ubicacionService.getAll({}));
    this.regionales = this.menuBarService.hideOptions(
      'regional',
      this.regionales,
      'id',
      this.params,
      null
    );
  }

  onChangeRegional() {
    //
  }

  buildForm() {
    this.dataForm = this.fb.group({
      id: [null],
      descripcion: [null, Validators.required],
      abreviatura: [null, [Validators.required]],
      codigo: [null],
      numeroCentro: [null],
      tipoCentroMedicoId: [null, [Validators.required]],
      nivelAtencionId: [null, [Validators.required]],
      eliminacionReservas: [false]
    });
  }

  setValueForm() {
    this.dataForm.setValue({
      id: this.data.id,
      descripcion: this.data.descripcion,
      abreviatura: this.data.abreviatura,
      codigo: this.data.codigo,
      numeroCentro: this.data.numeroCentro,
      tipoCentroMedicoId: this.data.tipoCentroMedicoId,
      nivelAtencionId: this.data.nivelAtencionId,
      eliminacionReservas: this.data.eliminacionReservas ?? false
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
    const data = {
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
    this.centroMedicoService.put(this.f.id.value, this.dataForm.value).subscribe({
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
