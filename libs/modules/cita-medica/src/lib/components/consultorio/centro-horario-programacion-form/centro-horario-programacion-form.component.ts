import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CentroConfiguracionService } from '@pgr-cns/services/cita-medica';
import { CentroMedicoService } from '@pgr-cns/services/vigencia';
import { MenubarService, UbicacionService } from '@pgr-cns/shared/components';
import { MessageService } from 'primeng/api';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-centro-horario-programacion-form',
  templateUrl: './centro-horario-programacion-form.component.html',
  styleUrls: ['./centro-horario-programacion-form.component.scss']
})
export class CentroHorarioProgramacionFormComponent implements OnInit {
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
  title: string = 'Configuración apertura de horario en linea';
  user: any;
  asegurado: any;
  consultorio: any;
  regionales: any = [];
  centrosMedicos: any = [];
  consultoriosERP: any = [];
  tiposConsultorio: any = [];
  botonSave: boolean = false;

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private ubicacionService: UbicacionService,
    private centroMedicoService: CentroMedicoService,
    private menuBarService: MenubarService,
    private datePipe: DatePipe,
    private centroConfiguracionService: CentroConfiguracionService
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        this.getRegional();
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
    if (this.dataForm.controls.centroMedicoId.value > 0) {
      this.getConfiguacionCentro();
    }
  }

  onChangeCentroMedico() {
    this.getConfiguacionCentro();
  }

  async getConfiguacionCentro() {
    let data: any = await lastValueFrom(this.centroConfiguracionService.getById(this.dataForm.controls.centroMedicoId.value));
    if (data) {
      let fecha = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
      let inicioProgramacion = Date.parse(`${fecha} ${data.inicioProgramacion}`);
      let finProgramacion = Date.parse(`${fecha} ${data.finProgramacion}`);
      this.dataForm.controls.inicioProgramacion.setValue(new Date(inicioProgramacion));
      this.dataForm.controls.finProgramacion.setValue(new Date(finProgramacion));
      this.dataForm.controls.estado.setValue(data.estado);
      this.f.inicioProgramacion.disable();
      this.f.finProgramacion.disable();
      this.f.estado.disable();
      this.botonSave = false;
    }
    else {
      this.dataForm.controls.inicioProgramacion.setValue(null);
      this.dataForm.controls.finProgramacion.setValue(null);
      this.dataForm.controls.estado.setValue(true);
      this.f.inicioProgramacion.enable();
      this.f.finProgramacion.enable();
      this.f.estado.enable();
      this.botonSave = true;
    }

  }

  buildForm() {
    this.dataForm = this.fb.group({
      regionalId: [null, [Validators.required]],
      centroMedicoId: [null, [Validators.required]],
      inicioProgramacion: [null, Validators.required],
      finProgramacion: [null, [Validators.required]],
      estado: [true],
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
      centroMedicoId: this.f.centroMedicoId.value,
      inicioProgramacion: this.datePipe.transform(this.f.inicioProgramacion.value, 'HH:mm'),
      finProgramacion: this.datePipe.transform(this.f.finProgramacion.value, 'HH:mm'),
      estado: this.f.estado.value,
    };
    this.centroConfiguracionService.post(data).subscribe({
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

  habilitarEdicion() {
    this.f.inicioProgramacion.enable();
    this.f.finProgramacion.enable();
    this.f.estado.enable();
    this.botonSave = true;
  }
}
