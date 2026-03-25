import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';
import { DatePipe } from '@angular/common';
import {
  AseguradosService, ConsultorioHorarioService, HorasService, ReporteService, ReservasExtrasService, ReservasService
} from '@pgr-cns/services/cita-medica';
import { MenubarService, UbicacionService } from '@pgr-cns/shared/components';
import { CentroMedicoService, ConsultorioService } from '@pgr-cns/services/vigencia';

@Component({
  selector: 'pgr-cns-reserva-form',
  templateUrl: './reserva-form.component.html',
  styleUrls: ['./reserva-form.component.scss'],
})
export class ReservaFormComponent implements OnInit, OnChanges {
  @Input() toggle: boolean = false;
  @Input() data: any;
  @Input() params: any;
  @Input() consultorioId: number = 0;
  @Input() consultorioHorarioId: number = 0;
  @Output() onClosed = new EventEmitter();
  @Output() onSaveSucces = new EventEmitter();

  consultorioDisponible: any;
  personaImagen: any;
  imageToShow: any;
  isImageLoading!: boolean;
  asignacionMedicoId: number = 0;
  dataForm: FormGroup = this.fb.group({});
  title: string = 'Nueva Reserva';
  user: any;
  asegurado: any;
  consultorio: any;
  regionales: any = [];
  centrosMedicos: any = [];
  consultorios: any = [];
  consultorioHorarios: any = [];
  horas: any = [];
  horasRegulares: any = [];
  horasExtras: any = [];
  asegurados: any = [];
  url: string = '';
  minDate: Date = new Date();
  idConsultorios: any = [];

  openFormAseg: boolean = false;

  asignAsegurado: any;
  fichasAdicionales: any = [];

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private ubicacionService: UbicacionService,
    private centroMedicoService: CentroMedicoService,
    private consultorioService: ConsultorioService,
    private aseguradosService: AseguradosService,
    private horasService: HorasService,
    private reservasService: ReservasService,
    private pipe: DatePipe,
    private menuBarService: MenubarService,
    private consultorioHorarioService: ConsultorioHorarioService,
    private reporteService: ReporteService,
    private reservasExtrasService: ReservasExtrasService

  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        this.minDate = new Date();
        this.f.fechaReserva.setValue(this.minDate);
        if (this.data) {
          this.setValueForm();
          this.title = 'Editar Reserva';
        } else {
          this.getRegionales();
          this.title = 'Nueva Reserva';
        }
      }
    }
    if ('params' in changes) {
      if (this.params) {
        this.getRegionales();
      }
    }
  }

  ngOnInit(): void {
    this.buildForm();
  }

  buildForm() {
    this.dataForm = this.fb.group({
      id: [null],
      aseguradoId: [null, [Validators.required]],
      regionalId: [null, [Validators.required]],
      centroMedicoId: [null, [Validators.required]],
      consultorioId: [null, [Validators.required]],
      consultorioHorarioId: [null, [Validators.required]],
      horaId: [null, [Validators.required]],
      fechaReserva: [new Date(), [Validators.required]],
      estadoReservaId: [true],
      fuenteRegistroId: [3],
      observaciones: [''],
      medicoPersonaId: [0],
      estado: [true],
      primeraAtencion: [false],
      extras: [false],
    });
  }

  setValueForm() {
    let fechaReserva = Date.parse(this.data.fechaReserva);
    this.data.datosAsegurado.nombre_completo =
      `${this.data.asegurado.nombres} ${this.data.asegurado.paterno} ${this.data.asegurado.materno}`;
    this.data.datosAsegurado.estado = this.data.datosAsegurado.estadoAsegurado;
    this.data.datosAsegurado.matricula = this.data.asegurado.matricula;
    this.data.datosAsegurado.documentoIdentidad = this.data.asegurado.documentoIdentidad;
    this.dataForm.controls.centroMedicoId.setValue(this.data.consultorioHorario?.centroMedicoId);
    this.f.fechaReserva.setValue(new Date(fechaReserva));
    this.getConsultorios();
    this.dataForm.setValue({
      id: this.data.id,
      aseguradoId: this.data.datosAsegurado,

      regionalId: 0,
      centroMedicoId: this.data.consultorioHorario.centroMedicoId,
      consultorioId: this.data.consultorioHorario.consultorioId,
      consultorioHorarioId: this.data.consultorioHorarioId,
      horaId: 0,
      fechaReserva: new Date(fechaReserva),
      estadoReservaId: this.data.estadoReservaId,
      fuenteRegistroId: 3,
      observaciones: '',
      medicoPersonaId: 0,
      estado: this.data.estadoRegistro,
      primeraAtencion: this.data.tipoReserva == 1,
      extras: false
    });
    this.getHoras();
    this.dataForm.controls.horaId.setValue(this.data.horaId);

    this.f.aseguradoId.disable();
    this.f.consultorioId.disable();
  }


  async getRegionales() {
    if (this.regionales.length == 0) {
      this.regionales = await lastValueFrom(this.ubicacionService.getAll({}));
    }
    if (this.regionales.length == 1) {
      this.f.regionalId.disable();
    }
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
    if (this.centrosMedicos.length == 0) {
      this.centrosMedicos = await lastValueFrom(this.centroMedicoService.getAll({ ubicacionRegionalId: this.dataForm.controls.regionalId.value }));
    }
    if (this.centrosMedicos.length == 1) {
      this.f.centroMedicoId.disable();
    }
    this.centrosMedicos = this.menuBarService.hideOptions(
      'centroMedico',
      this.centrosMedicos,
      'id',
      this.params,
      null
    );
    this.f.centroMedicoId.setValue(this.centrosMedicos.length > 1 ? 0 : this.centrosMedicos[0].id);
    if (this.f.centroMedicoId.value > 0) {
      this.getConsultorios();
    }
  }

  onChangeCentroMedico() {
    this.getConsultorios();
  }

  async getConsultorios() {
    if (this.consultorios.length == 0) {
      let consultorioHorarios = await lastValueFrom(this.consultorioHorarioService.getByCentroMedico(
        { centroMedicoId: this.dataForm.controls.centroMedicoId.value }));
      if (consultorioHorarios.length > 0) {
        this.idConsultorios = consultorioHorarios.map((x: any) => { return x.consultorioId; });
        this.consultorios = await lastValueFrom(this.consultorioService.getByIds({ ids: this.idConsultorios }));
      } else {
        if (this.toggle) {
          this.messageService.add({
            severity: 'warn',
            summary: 'Alerta',
            detail: 'El centro médico no tiene consultorios configurados para la reserva de fichas.',
          });
        }
      }
    }
    if (this.data) {
      this.f.consultorioId.setValue(this.data.consultorioHorario.consultorioId);
    }
    else {
      if (this.consultorioId > 0) {
        this.f.consultorioId.setValue(this.consultorioId);
      } else {
        if (this.toggle) {
          this.messageService.add({
            severity: 'warn',
            summary: 'Alerta',
            detail: 'El centro médico no tiene consultorios configurados para realizar la transferencia.',
          });
        }
      }
    }
    if (this.f.consultorioId.value > 0) {
      this.getConsultorioHorarios();
    }
  }

  onChangeConsultorio() {
    this.consultorioHorarios = [];
    this.f.consultorioHorarioId.setValue(null);
    this.horas = [];
    this.f.horaId.setValue(null);
    this.getConsultorioHorarios();
  }

  async getConsultorioHorarios() {
    this.consultorioHorarios = await lastValueFrom(this.consultorioHorarioService.getByFecha(
      {
        consultorioId: this.f.consultorioId.value,
        fecha: this.pipe.transform(this.f.fechaReserva.value, 'yyyy-MM-dd'),
      }));
    if (this.consultorioHorarios.length > 0) {
      this.consultorioHorarios = this.consultorioHorarios.map(
        (x: any) => {
          x.horario_descripcion = `${x.medicoUsuario?.nombres}  [${x.horario.descripcion}]`;
          return x;
        }
      );
      if (this.consultorioId == this.f.consultorioId.value && this.consultorioHorarioId > 0) {
        let consHorario = this.consultorioHorarios.find((x: any) => x.id == this.consultorioHorarioId);
        if (consHorario) {
          this.f.consultorioHorarioId.setValue(this.consultorioHorarioId);
        }
        else {
          this.f.consultorioHorarioId.setValue(this.consultorioHorarios[0].id);
        }
      } else {
        if (this.consultorioHorarios.length == 1) {
          this.f.consultorioHorarioId.setValue(this.consultorioHorarios[0].id);
        }
        else {
          this.f.consultorioHorarioId.setValue(null);
        }
      }
    }
    else {
      if (this.toggle) {
        this.messageService.add({
          severity: 'warn',
          summary: 'Alerta',
          detail: 'No se encontraron medicos disponibles para esta fecha',
        });
      }
    }
    if (this.f.consultorioHorarioId.value > 0) {
      this.getHoras();
    }
  }

  onChangeConsultorioHorario() {
    this.horas = [];
    this.f.horaId.setValue(null);
    this.getHoras();
  }

  async getHoras() {
    this.horasExtras = []
    this.fichasAdicionales = []

    this.horas = await this.horasService.getByConsultorioHorario(
      this.dataForm.controls.consultorioHorarioId.value,
      {
        fechaReserva: this.pipe.transform(
          this.f.fechaReserva.value,
          'yyyy-MM-dd'
        ),
        horaId: 0
        // horaId: this.data ? this.data.horaId : 0
      }
    );
    if (this.horas) {
      let horasCopy = this.horas;
      this.horas = this.horas.filter((x: any) => (x.horarioValido == true || x.id == this.data?.horaId) && !x.isAdicional);

      this.fichasAdicionales = await lastValueFrom(this.reservasExtrasService.getByConsultorioHorario(
        { consultorioHorarioId: this.f.consultorioHorarioId.value, fecha: this.pipe.transform(this.f.fechaReserva.value, 'yyyy-MM-dd') }));

      if (this.fichasAdicionales.length > 0) {
        let i: number = 0;
        this.horasExtras = horasCopy.filter((x: any) => x.isAdicional == true);
        let extras: any = [];
        this.horasExtras.map((x: any) => {
          i++;
          if (i <= this.fichasAdicionales.length && x.horarioValido) {
            extras = [...extras, x]
          }
        });
        this.horasExtras = extras;
      }
      this.horas = [...this.horas, ...this.horasExtras];

      // if (this.f.extras.value == false) {
      // }
      // else {
      // }
    }
    if (!this.data) {
      if (this.horas.length > 0) {
        this.assignSchedule(this.horas[0].id);
      }
    }
    // if (this.horas && this.data) {
    //   this.assignSchedule(this.data.horaId);
    // }
  }

  changeHorasExtras() {
    this.getHoras();
  }

  saveData() {
    if (!this.dataForm.valid) {
      this.dataForm.markAllAsTouched();
      return;
    }
    this.dataForm.disable();
    if (this.title.indexOf('Nueva') > -1) this.add();
    else this.edit();
  }

  async add() {
    let hora = this.horas.find((x: any) => x.id == this.f.horaId.value);
    let data = {
      fechaReserva: this.pipe.transform(this.f.fechaReserva.value, 'yyyy-MM-dd'),
      observaciones: this.f.observaciones.value,
      horaId: this.f.horaId.value,
      aseguradoId: this.f.aseguradoId.value.aseguradoId,
      consultorioHorarioId: this.f.consultorioHorarioId.value,
      medicoUsuarioId: this.f.consultorioHorarioId.value?.medicoUsuario?.id,
      estadoReservaId: 2,
      fuenteRegistroId: 3, //1 Vigencia
      consultorioAdscritoId: this.f.aseguradoId.value.consultorioId,
      consultorioAdscrito: this.f.aseguradoId.value.consultorio,
      grupoFamiliarId: this.f.aseguradoId.value.grupoFamiliarId,
      tipoReserva: hora.isAdicional ? 9 : this.f.primeraAtencion.value ? 1 : 2,
      isNuevo: this.f.primeraAtencion.value
      // asegurado: this.f.aseguradoId.value,
    };
    this.reservasService.post(data).subscribe({
      next: (x: any) => {
        // this.close(true);
        this.saveEnd(true);
        this.messageService.add({
          severity: 'success',
          summary: '¡Registro exitoso!',
          detail: 'Se guardo correctamente',
        });
        this.print(x);
      },
      error: () => {
        this.getHoras();
        this.dataForm.enable();
        this.messageService.add({
          severity: 'warn',
          summary: 'Alerta',
          detail: 'Se actualizaron los horas disponibles, vuelva a intentar',
        });
      },
      complete: () => {
        this.dataForm.enable();
      },
    });
  }

  async edit() {
    let data = {
      fechaReserva: this.f.fechaReserva.value,
      observaciones: this.f.observaciones.value,
      horaId: this.f.horaId.value,
      aseguradoId: this.f.aseguradoId.value.aseguradoId,
      consultorioHorarioId: this.f.consultorioHorarioId.value,
      medicoPersonaId: 0,
      estadoReservaId: 2,
      fuenteRegistroId: 3,
      estado: this.f.estado.value,
      asegurado: this.data.asegurado,
      tipoReserva: this.f.primeraAtencion.value ? 1 : 2
    };
    this.reservasService.put(this.f.id.value, data).subscribe({
      next: (x: any) => {
        this.close(true);
        this.messageService.add({
          severity: 'success',
          summary: '¡Registro exitoso!',
          detail: 'Se edito correctamente',
        });
        this.print(x);
      },
      error: () => {
        this.f.horaId.setValue(this.data.horaId);
        this.getHoras();
        this.dataForm.enable();
        this.messageService.add({
          severity: 'warn',
          summary: 'Alerta',
          detail: 'Se actualizaron los horas disponibles, vuelva a intentar',
        });
      },
      complete: () => {
        this.getHoras();
        this.dataForm.enable();
      },
    });
  }

  close(type: boolean) {
    this.dataForm.enable();
    this.dataForm.reset();
    this.toggle = false;
    this.horas = [];
    this.buildForm();
    this.onClosed.emit(type);
  }

  saveEnd(type: boolean) {
    if (type) {
      this.minDate = new Date();
      this.f.fechaReserva.setValue(this.minDate);
      this.f.primeraAtencion.setValue(false);
      this.getHoras()
      this.f.aseguradoId.setValue(null);
      this.f.horaId.setValue(null);
      this.onSaveSucces.emit(type);
    }
  }

  get f() {
    return this.dataForm.controls;
  }

  async searchAsegurados(event: any) {
    this.asegurados = await this.aseguradosService.getAll(
      event.target.value,
      true
    );
  }

  assignSchedule(id: number) {
    this.dataForm.controls['horaId'].setValue(id);
    this.horas = this.horas.map((x: any) => {
      if (x.selected) {
        x.selected = false;
      }
      this.asignacionMedicoId = x.asignacionMedicoId;
      return x;
    });
    this.horas.find((d: any) => d.id == id).selected = true;
    // if (!this.data) {
    //   this.openFormAseg = true;
    // }
  }

  asignarAsegurado() {
    this.openFormAseg = true;
  }

  limpiarAsegurado() {
    this.f.aseguradoId.setValue(null);
  }

  onSelectAsegurado() {
    if (this.f.aseguradoId.value?.consultorioId > 0 && this.f.aseguradoId.value?.centroMedicoId == this.centrosMedicos[0].id) {
      let consAseg = this.consultorios.find((x: any) => x.id == this.f.aseguradoId.value?.consultorioId);
      if (consAseg) {
        this.f.consultorioId.setValue(this.f.aseguradoId.value.consultorioId);
      }
      else {
        this.messageService.add({
          severity: 'warn',
          summary: 'Alerta',
          detail: 'Su consultorio adscrito no cuenta con un medico asignado.',
        });
      }
    } else {
      this.f.consultorioId.setValue(this.consultorioId);
      this.messageService.add({
        severity: 'warn',
        summary: 'Alerta',
        detail: 'El asegurado no tiene un consultorio Adscrito',
      });
    }
  }

  print(data: any) {
    this.reporteService.print(data);
  }

  formularioAsegurado() {
    this.openFormAseg = true;
  }

  handleCloseForm($event: boolean) {
    this.openFormAseg = $event;
    if ($event) {
      this.openFormAseg = false;
    }
  }

  handleAsign($event: any) {
    if ($event) {
      this.f.aseguradoId.setValue($event);
      this.asignAsegurado = $event;
      this.openFormAseg = false;
      if (new Date() > this.f.fechaReserva.value) {
        this.minDate = new Date();
        this.f.fechaReserva.setValue(this.minDate);
      }
      this.getHoras();
    }
  }
}
