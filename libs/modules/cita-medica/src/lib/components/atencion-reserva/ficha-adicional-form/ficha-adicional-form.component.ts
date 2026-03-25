import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';
import { DatePipe } from '@angular/common';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { ConsultorioHorarioService, ReservasExtrasService } from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries

@Component({
  selector: 'pgr-cns-ficha-adicional-form',
  templateUrl: './ficha-adicional-form.component.html',
  styleUrls: ['./ficha-adicional-form.component.scss']
})
export class FichaAdicionalFormComponent implements OnInit, OnChanges {
  @Input() toggle = false;
  @Input() consultorioMedico: any;
  @Output() onClosed = new EventEmitter();

  consultorioDisponible: any;
  personaImagen: any;
  imageToShow: any;
  isImageLoading!: boolean;
  asignacionMedicoId = 0;
  dataForm: FormGroup = this.fb.group({});
  title = 'Detalle Reserva';
  asegurado: any;
  consultorio: any;
  regionales: any = [];
  centrosMedicos: any = [];
  consultorios: any = [];
  consultorioHorarios: any = [];
  horas: any = [];
  estadosReserva: any = [];
  estadosReservaFilter: any = [];
  asegurados: any = [];
  centroMedicoReserva: any;
  isTransferencia = false;
  isReconsulta = false;
  minDate: Date = new Date();
  dataAtencion: any;

  buttonSaveEstado = false;
  fichasAdicionalesDisponibles = 0;

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private consultorioHorarioService: ConsultorioHorarioService,
    private datePipe: DatePipe,
    private reservasExtrasService: ReservasExtrasService
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        this.buildForm();
        this.getConsultorioHorarios();
      }
    }
  }

  ngOnInit(): void {
    this.buildForm();
  }


  buildForm() {
    this.dataForm = this.fb.group({
      fecha: [new Date(), [Validators.required]],
      consultorioId: [null],
      medicoUsuarioId: [null],
      consultorioHorarioId: [null, [Validators.required]],
      cantidad: [1],
    });
  }

  async getConsultorioHorarios() {
    const data = { consultorioId: this.consultorioMedico.consultorioId, medicoUsuarioId: this.consultorioMedico.medicoUsuarioId };
    this.consultorioHorarios = await lastValueFrom(this.consultorioHorarioService.getListByMedico(data));
    if (this.consultorioHorarios) {
      this.consultorioHorarios = this.consultorioHorarios.map((x: any) => {
        x.horario_descripcion = `${x.horario.horaInicioDetalle} - ${x.horario.horaFinDetalle} [${x.horario.numeroFichasAdicionales} Fichas Adicionales Asignadas]`;
        return x;
      });
      if (this.consultorioHorarios.length == 1) {
        this.f.consultorioHorarioId.setValue(this.consultorioHorarios[0].id);
        this.getFichasExtras();
      }
    }
  }

  onchangeConsultoriohorario() {
    this.getFichasExtras();
  }

  async getFichasExtras() {
    const data = { consultorioHorarioId: this.f.consultorioHorarioId.value, fecha: this.datePipe.transform(this.f.fecha.value, 'yyyy-MM-dd') };
    const fichasAdicionales = await lastValueFrom(this.reservasExtrasService.getByConsultorioHorario(data));
    if (fichasAdicionales) {
      const consHor = this.consultorioHorarios.find((x: any) => x.id == this.f.consultorioHorarioId.value);
      const fichasAd = fichasAdicionales.filter((x: any) => x.consultorioHorarioId == this.f.consultorioHorarioId.value)
      this.fichasAdicionalesDisponibles = consHor?.horario?.numeroFichasAdicionales - fichasAd.length;
      this.fichasAdicionalesDisponibles = this.fichasAdicionalesDisponibles < 0 ? 0 : this.fichasAdicionalesDisponibles;
    }
  }

  saveData() {
    if (!this.dataForm.valid) {
      this.dataForm.markAllAsTouched();
      return;
    }
    this.dataForm.disable();
    if (this.f.cantidad.value > this.fichasAdicionalesDisponibles) {
      this.dataForm.enable();
      this.messageService.add({ severity: 'warn', summary: 'Alerta', detail: 'Cantidad de Fichas Adicionales superada' });
      return;
    }
    this.addFichaAdicional();
  }

  addFichaAdicional() {
    const data = {
      fecha: this.datePipe.transform(this.f.fecha.value, 'yyyy-MM-dd'),
      consultorioId: this.consultorioMedico.consultorioId,
      medicoUsuarioId: this.consultorioMedico.medicoUsuarioId,
      consultorioHorarioId: this.f.consultorioHorarioId.value,
      cantidad: this.f.cantidad.value,
    };

    this.reservasExtrasService.post(data).subscribe({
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
          detail: 'No se pudo registrar la ficha adicional',
        });
      },
      complete: () => {
        this.dataForm.enable();
      },
    });
  }

  close(type: boolean) {
    this.buttonSaveEstado = this.isTransferencia = this.isReconsulta = false;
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
