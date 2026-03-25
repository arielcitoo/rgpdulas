import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { Inhabilitacion } from '@pgr-cns/models/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { ConsultorioHorarioService, HorarioService, HorasService, InhabilitacionService, ReservasService } from '@pgr-cns/services/cita-medica';
import { ConfirmationService, MessageService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-reconsulta-form',
  templateUrl: './reconsulta-form.component.html',
  styleUrls: ['./reconsulta-form.component.scss']
})
export class ReconsultaFormComponent implements OnInit, OnChanges {
  @Input() toggle = false;
  @Input() reserva: any;
  @Input() consultorioMedico: any;
  @Output() onClosed = new EventEmitter();
  title = 'Registro Reconsulta';
  dataForm: FormGroup = this.fb.group({});
  horas: any = [];
  inhabilitaciones: Inhabilitacion[] = [];

  diasSemana: string[] = ['DOM', 'LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB'];

  horarios: any;

  dayStatusArray: any[] = [];

  constructor(
    private horasService: HorasService,
    private fb: FormBuilder,
    private pipe: DatePipe,
    private messageService: MessageService,
    private consultorioHorarioService: ConsultorioHorarioService,
    private reservasService: ReservasService,
    private confirmationService: ConfirmationService,
    private inhabilitacionService: InhabilitacionService,
    private horarioService: HorarioService

  ) { }

  ngOnInit(): void {
    this.buildForm();
  }


  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        this.buildForm();
        this.getConsultorioHorarios();
      }
    }
  }

  buildForm() {
    this.dataForm = this.fb.group({
      consultorioHorarioId: [null, [Validators.required]],
      fechaReserva: [new Date(), [Validators.required]],
      referenciaId: [null],
      horaId: [null, [Validators.required]],
      estadoReservaId: [1],
      observaciones: [null],
    });
    this.horas = [];
  }

  get f() {
    return this.dataForm.controls;
  }

  async getConsultorioHorarios() {
    // this.consultorioHorarios = await lastValueFrom(this.consultorioHorarioService.getListByMedico({ consultorioId: this.consultorioMedico.consultorioId, medicoUsuarioId: this.consultorioMedico.medicoUsuarioId }));
    const data = {
      consultorioId: this.consultorioMedico.consultorioId,
      medicoUsuarioId: this.consultorioMedico.medicoUsuarioId,
      fecha: this.pipe.transform(this.dataForm.controls['fechaReserva'].value, 'yyyy-MM-dd')
    };
    this.horarios = await lastValueFrom(this.consultorioHorarioService.getHorarios(data));
    if (this.horarios?.length > 0) {
      // this.consultorioHorarios = this.consultorioHorarios.map((x: any) => {
      //   x.horario_descripcion = `${x.horario.horaInicioDetalle} - ${x.horario.horaFinDetalle} [${x.horario.numeroFichasAdicionales} Fichas Adicionales Asignadas]`;
      //   x.horario_detalle = x.horario?.descripcion;
      //   return x;
      // });
      // if (this.consultorioHorarios.length == 1) {
      // this.f.consultorioHorarioId.setValue(this.consultorioHorarios[0].id);
      // this.horarioSelected = this.consultorioHorarios.find((x: any) => x.id == this.f.consultorioHorarioId.value);
      this.getHoras();
      this.getInhabilitacion();
      // }
    }
  }

  onChangeConsultorioHorario() {
    this.horas = [];
    this.f.horaId.setValue(null);
    this.getConsultorioHorarios();
  }


  async getHoras() {
    const data = { ids: this.horarios.map((x: any) => { return x.consultorioHorarioId }), fechaReserva: this.pipe.transform(this.f.fechaReserva.value, 'yyyy-MM-dd') };
    this.horas = await this.horasService.getHorasProgramacion(data);
    if (this.horas) {
      this.horas = this.horas.filter((x: any) => x.horarioValido == true && x.inhabilitado == false);
    } else {
      this.messageService.add({ severity: 'warn', summary: 'Alerta', detail: 'El consultorio no tiene horarios disponibles' });
    }
  }

  async getInhabilitacion() {
    this.inhabilitaciones = await lastValueFrom(this.inhabilitacionService.getInhabilitacionesMedico(
      {
        centroMedicoId: this.consultorioMedico.centroMedicoId,
        medicoUsuarioId: this.consultorioMedico.medicoUsuarioId,
        fecha: this.pipe.transform(this.f.fechaReserva.value, 'yyyy-MM-dd'),
        consultorioHorarioId: 0
      }
    ));
  }

  saveData() {
    if (!this.dataForm.valid) {
      this.dataForm.markAllAsTouched();
      return;
    }
    this.dataForm.disable();
    this.confirmationService.confirm({
      message: `Esta seguro de registrar la reconsulta?`,
      header: 'ALERTA DE RECONSULTA',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => { this.addReconsulta(); },
      rejectLabel: 'No',
      reject: () => {
        this.dataForm.enable();
        return;
      },
    });

  }

  async addReconsulta() {
    this.f.referenciaId.setValue(this.reserva.id);
    this.f.fechaReserva.setValue(this.pipe.transform(this.f.fechaReserva.value, 'yyyy-MM-dd'));
    this.reservasService.postReconsulta(this.dataForm.value).subscribe({
      next: (x: any) => {
        this.close(true);
        this.messageService.add({ severity: 'success', summary: '¡Registro exitoso!', detail: 'Se guardo correctamente' });
        this.confirmationService.confirm({
          message: `<br>Debe pasar por vigencia de derechos para la confirmación de su atención<br><br>`,
          header: 'Confirmación de Reconsulta',
          icon: 'pi pi-info-circle',
          rejectVisible: false,
          acceptLabel: 'Aceptar',
          accept: () => {
            return;
          },
        });
      },
      error: () => {
        this.dataForm.enable();
        this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'No se pudo guardar el registro' });
      },
      complete: () => {
        this.dataForm.enable();
      },
    });
  }
  close(type: boolean) {
    this.toggle = false;
    this.buildForm();
    this.inhabilitaciones = [];
    this.onClosed.emit(type);
  }

  getDiasMarcados(diasAtencion: any): string {
    if (!diasAtencion) return '';
    let diasArray: number[] = [];
    if (typeof diasAtencion === 'string') {
      try {
        diasArray = JSON.parse(diasAtencion);
      } catch {
        return '';
      }
    } else {
      diasArray = diasAtencion;
    }
    if (!Array.isArray(diasArray) || diasArray.length === 0) return '';

    diasArray = diasArray.slice().sort((a, b) => a - b);
    return diasArray
      .filter((d) => d >= 0 && d < this.diasSemana.length)
      .map((d) => this.diasSemana[d])
      .join('-');
  }

  horaSelected($event: any) {
    const hora = this.horas.find((x: any) => x.id == $event.value);
    this.dataForm.controls['consultorioHorarioId'].setValue(hora.consultorioHorarioId);
  }


  onCalendarShow() {
    setTimeout(() => {
      this.getDataForCalendar(this.f.fechaReserva.value);
    }, 100);
  }

  onCalendarMonthChange(event: any) {
    const currentViewDate = event.month !== undefined && event.year !== undefined
      ? new Date(event.year, event.month - 1, 1)
      : new Date();
    this.getDataForCalendar(currentViewDate);
  }

  getDataForCalendar(fechaCalendario: Date) {
    this.dayStatusArray = [];

    const fechaAUsar = fechaCalendario || new Date(this.f.fechaReserva.value.getFullYear(), this.f.fechaReserva.value.getMonth(), 1);

    const data = {
      consultorioId: this.consultorioMedico.consultorioId,
      medicoUsuarioId: this.consultorioMedico.medicoUsuarioId,
      fecha: this.pipe.transform(fechaAUsar, 'yyyy-MM-dd'),
    };
    this.horarioService.getVerificarCalendario(data).subscribe({
      next: (res: any) => {
        this.dayStatusArray = res.map((item: any) => ({
          day: item.dia,
          status: item.estado, // 'ocupado' o 'parcial'
        }));
        this.applyCalendarColors();
      },
      error: (err: any) => {
        console.error('Error fetching calendar data:', err);
      },
    });
  }

  applyCalendarColors() {
    const calendarCells = document.querySelectorAll('.custom-calendar .p-datepicker-calendar td');

    calendarCells.forEach((cell: Element) => {
      const daySpan = cell.querySelector('span');

      if (daySpan && !cell.classList.contains('p-datepicker-other-month')) {
        const dayNumber = parseInt(daySpan.textContent || '0');
        const dayStatus = this.dayStatusArray.find(item => item.day === dayNumber);

        daySpan.classList.remove('dia-ocupado', 'dia-parcial');
        daySpan.removeAttribute('data-tooltip');
        daySpan.removeAttribute('title');

        if (dayStatus) {
          switch (dayStatus.status) {
            case 'ocupado':
              daySpan.classList.add('dia-ocupado');
              daySpan.setAttribute('title', 'Sin disponibilidad de citas');
              break;
            case 'parcial':
              daySpan.classList.add('dia-parcial');
              break;
          }
        }
      }
    });
  }
}
