import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { CentroMedicoService, ConsultorioService, ParametricasService } from '@pgr-cns/services/vigencia';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { ConsultorioHorarioService } from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { MenubarService, UbicacionService } from '@pgr-cns/shared/components';
import { MessageService } from 'primeng/api';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-consultorio-form',
  templateUrl: './consultorio-form.component.html',
  styleUrls: ['./consultorio-form.component.scss'],
})
export class ConsultorioFormComponent implements OnInit {
  @Input() toggle = false;
  @Input() data: any;
  @Input() params: any;
  @Output() onClosed = new EventEmitter();
  consultorioDisponible: any;
  consultorioSelected: any;
  personaImagen: any;
  imageToShow: any;
  isImageLoading!: boolean;
  asignacionMedicoId = 0;
  dataForm: FormGroup = this.fb.group({});
  title = 'Nuevo Consultorio';
  user: any;
  asegurado: any;
  consultorio: any;
  regionales: any = [];
  centrosMedicos: any = [];
  consultoriosERP: any = [];
  tiposConsultorio: any = [];
  tiposEspecialidad: any = [];
  date: Date = new Date();

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private ubicacionService: UbicacionService,
    private centroMedicoService: CentroMedicoService,
    private consultorioService: ConsultorioService,
    private parametricasService: ParametricasService,
    private menuBarService: MenubarService,
    private consultorioHorarioService: ConsultorioHorarioService,
    private datePipe: DatePipe,
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        if (this.data) {
          this.setValueForm();
          this.title = 'Editar Consultorio';
        } else {
          this.getRegional();
          this.title = 'Nuevo Consultorio';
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

  buildForm() {
    this.dataForm = this.fb.group({
      id: [null],
      regionalId: [null, [Validators.required]],
      centroMedicoId: [null, [Validators.required]],
      descripcion: [null, Validators.required],
      abreviatura: [null, [Validators.required]],
      tipoConsultorioId: [null, [Validators.required]],
      tipoEspecialidadId: [null],
      estado: [true],
    });
  }

  getDataDropdowns() {
    forkJoin([
      this.parametricasService.getTipoConsultorio({}),
      this.parametricasService.getTipoEspecialidad({}),
    ]).subscribe((allResult: any) => {
      this.tiposConsultorio = allResult[0];
      this.tiposEspecialidad = allResult[1];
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

  onChangeCentroMedico() {
    //
  }

  onChangeTipoConsultorio() {
    this.f.tipoEspecialidadId.setValue(null);
    this.consultorioSelected = 0;
  }

  async GetEstadoHorarioMedico() : Promise<unknown>{
    let flag = false;
    const respuesta = await lastValueFrom(this.consultorioHorarioService.getEstadoHorarioMedicoByConsultorio({
      consultorioId: this.consultorioSelected,
      fecha: this.datePipe.transform(this.date, 'yyyy-MM-dd')
    }));
    if(respuesta.length > 0) {
      respuesta.forEach((dato) => {
        if(dato.estadoHorario && dato.estadoConsultorioHorarios) {
          flag = true;
        } else {
          if(dato.enRotacion){
            flag = true;
          }
        }
      });
    }
    return flag;
  }

  setValueForm() {
    this.dataForm.setValue({
      id: this.data.id,
      regionalId: 0,
      centroMedicoId: 0,
      descripcion: this.data.descripcion,
      abreviatura: this.data.abreviatura,
      tipoConsultorioId: this.data.tipoConsultorio ? this.data.tipoConsultorioId : null,
      tipoEspecialidadId: this.data.tipoEspecialidad ? this.data.tipoEspecialidadId : null,
      estado: this.data.estado,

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
      tipoConsultorioId: this.f.tipoConsultorioId.value,
      tipoEspecialidadId: this.f.tipoEspecialidadId.value,
    };
    this.consultorioService.post(data).subscribe({
      next: () => {
        this.close(true);
        this.messageService.add({
          severity: 'success', summary: '¡Registro exitoso!', detail: 'Se guardo correctamente'
        });
      },
      error: (x: any) => {
        this.dataForm.enable();
        if (x) {
          this.messageService.add({ severity: 'warn', summary: 'Error', detail: x.error?.detail });
        } else {
          this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'No se pudo guardar el registro' });
        }
      },
      complete: () => {
        // console.log('complete');
      },
    });
  }

  async edit() {
    const data = {
      id: this.f.id.value,
      descripcion: this.f.descripcion.value,
      abreviatura: this.f.abreviatura.value,
      estado: this.f.estado.value,
      tipoConsultorioId: this.f.tipoConsultorioId.value,
      tipoEspecialidadId: this.f.tipoEspecialidadId.value,
    };
    this.consultorioSelected = this.f.id.value;
    const validador = await this.GetEstadoHorarioMedico();
    if (this.f.estado.value === false) {
      if (validador === true) {
        this.messageService.add({
          severity: 'warn',
          summary: 'Advertencia',
          detail: 'El consultorio se encuentra con horario y medico asignado',
        });
        return 1;
      }
    }
    this.consultorioService.put(this.f.id.value, data).subscribe({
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
        // console.log('complete');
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
