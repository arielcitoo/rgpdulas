import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ConsultorioHorarioService, PersonalService, PrestamoArchivoService } from '@pgr-cns/services/cita-medica';
import { ConsultorioService } from '@pgr-cns/services/vigencia';
import { MessageService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-prestamo-form',
  templateUrl: './prestamo-form.component.html',
  styleUrls: ['./prestamo-form.component.scss']
})
export class PrestamoFormComponent implements OnInit, OnChanges {
  @Input() toggle: boolean = false;
  @Input() data: any;
  @Input() params: any;
  @Output() onClosed = new EventEmitter();

  maxDate: Date = new Date();
  usuarios: any = [];
  consultorios: any = [];
  destinoInexistente: boolean = false;
  user: any;

  dataForm: FormGroup = this.fb.group({});
  title: string = 'Nuevo Prestamo';

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private personalService: PersonalService,
    private consultorioService: ConsultorioService,
    private consultorioHorarioService: ConsultorioHorarioService,
    private prestamoArchivoService: PrestamoArchivoService,
    private datePipe: DatePipe,
  ) { }

  ngOnInit(): void {
    this.buildForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        if (this.params?.centroMedicoId > 0) {
          this.getConsultorios();
        }
        if (this.data) {
          this.setValueForm();
          this.title = 'Editar Prestamo';
        } else {
          this.title = 'Nuevo Prestamo';
        }
      }
    }
    if ('params' in changes) {
      if (this.params) {
        if (this.params?.centroMedicoId > 0) {
          this.getConsultorios();
        }
      }
    }
  }

  async getConsultorios() {
    if (this.consultorios.length == 0) {
      let consultorioHorarios = await lastValueFrom(this.consultorioHorarioService.getByCentroMedico(
        { centroMedicoId: this.params?.centroMedicoId }));

      if (consultorioHorarios.length > 0) {
        let idConsultorios = consultorioHorarios.map((x: any) => { return x.consultorioId; });
        this.consultorios = await lastValueFrom(this.consultorioService.getByIds({ ids: idConsultorios }));
      }
      this.consultorios = [...this.consultorios, { id: 'inexistente', descripcion: 'OTRO' }]
      if (this.params?.consultorioId > 0) {
        this.f.consultorioDestinoId.setValue(this.params?.consultorioId);
      }
    }
  }

  buildForm() {
    this.dataForm = this.fb.group({
      prestamoArchivoId: [null],
      fechaPrestamo: [new Date(), [Validators.required]],
      usuarioReceptor: [null, [Validators.required]],
      consultorioDestinoId: [null, [Validators.required]],
      descripcionUsuarioReceptor: [null],
      destinoDescripcion: [null],
      observacionPrestamo: [null],
    });
  }

  setValueForm() {
    let fechaPres = Date.parse(this.data.fechaPrestamo);
    this.dataForm.setValue({
      prestamoArchivoId: this.data.prestamoArchivoId,
      fechaPrestamo: new Date(fechaPres),
      usuarioReceptor: this.data.usuarioReceptor,
      descripcionUsuarioReceptor: this.data.descripcionUsuarioReceptor,
      consultorioDestinoId: this.data.consultorioDestinoId,
      destinoDescripcion: this.data.destinoDescripcion,
      observacionPrestamo: this.data.observacionPrestamo,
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
    let resAsegs: any = [];
    if (this.params.tipoPrestamo == 1) {
      resAsegs = [{ reservaId: this.params.reserva.id, aseguradoId: this.params.reserva.aseguradoId }];
    }
    if (this.params.tipoPrestamo == 2) {
      resAsegs = [{ reservaId: null, aseguradoId: this.params.asegurado.aseguradoId }];
    }
    let cons = this.consultorios.find((x: any) => x.id == this.f.consultorioDestinoId.value);
    let data = {
      fechaPrestamo: this.datePipe.transform(this.f.fechaPrestamo.value, 'yyyy-MM-dd'),
      usuarioReceptor: this.user ? this.user.id : null,
      descripcionUsuarioReceptor: this.user ? this.user.nombres : this.f.usuarioReceptor.value,
      consultorioDestinoId: cons.id == 'inexistente' ? null : this.f.consultorioDestinoId.value,
      destinoDescripcion: cons.id == 'inexistente' ? this.f.destinoDescripcion.value : cons.descripcion,
      observacionPrestamo: this.f.observacionPrestamo.value,
      reservaAsegurados: resAsegs
    };
    this.prestamoArchivoService.postGroup(data).subscribe({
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
      descripcion: this.f.descripcion.value,
      estado: this.f.estado.value,
    };
    this.prestamoArchivoService.put(this.f.id.value, data).subscribe({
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

  async searchUsuarios(event: any) {
    this.usuarios = await this.personalService.getAll(event.target.value, true);
  }

  onSelectUsuario() {
    this.user = this.f.usuarioReceptor.value;
  }

  onChangeConsultorioDestino() {
    this.destinoInexistente = false;
    this.f.destinoDescripcion.removeValidators(Validators.required)
    if (this.f.consultorioDestinoId.value == 'inexistente') {
      this.destinoInexistente = true;
      this.f.destinoDescripcion.addValidators(Validators.required)
    }
    this.f.destinoDescripcion.updateValueAndValidity();
  }

  handleAutoComplete(event: any) {
    this.user = null;
    if (event.results && event.results.length === 0) {
      this.f.descripcionUsuarioReceptor.setValue(event.query);
    }
  }
}
