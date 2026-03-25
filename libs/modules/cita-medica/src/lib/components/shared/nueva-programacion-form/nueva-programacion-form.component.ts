import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AseguradosService, ConsultorioHorarioService, HorarioService, HorasService, InhabilitacionService, ReservasService } from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { VigenciaService } from '@pgr-cns/services/vigencia';
import { ConfirmationService, MessageService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';


@Component({
  selector: 'pgr-cns-nueva-programacion-form',
  templateUrl: './nueva-programacion-form.component.html',
  styleUrls: ['./nueva-programacion-form.component.scss']
})
export class NuevaProgramacionFormComponent {
  @Input() toggle = false;
  @Input() data: any;
  openFormVerify = false;
  @Output() onClosed = new EventEmitter();
  title = 'Nueva Programación';

  dataForm: FormGroup = this.fb.group({});
  horas: any = [];
  searchAsegurados = '';
  loadingGrid = false;
  selectedReservas: any[] = [];
  inhabilitaciones: any[] = [];

  reserva: any;
  imageToShow: any;
  img = false;

  aseguradoAsignado = false;
  aseguradoSelected: any;

  tiposProgramacion: any = [
    { id: 4, descripcion: 'Por Transferencia' },
    { id: 10, descripcion: 'Por Alta de Internación' },
    { id: 11, descripcion: 'Por Control' },
    // { id: 12, descripcion: 'Medicina Familiar' },
  ];
  horarios: any;
  diasSemana: string[] = ['DOM', 'LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB'];

  verifiedVigencia = false;
  dayStatusArray: any[] = [];

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private pipe: DatePipe,
    private consultorioHorarioService: ConsultorioHorarioService,
    private horasService: HorasService,
    private reservasService: ReservasService,
    private inhabilitacionService: InhabilitacionService,
    private vigenciaService: VigenciaService,
    private aseguradosService: AseguradosService,
    private sanitizer: DomSanitizer,
    private confirmationService: ConfirmationService,
    private horarioService: HorarioService
  ) {
    this.buildForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle && this.data) {
        this.getTipoProgramacion();
        this.buildForm();
        this.getConsultorioHorarios();
      }
    }
    if ('data' in changes) {
      if (this.toggle && this.data) {
        if (this.data.reserva) {
          this.reserva = this.data.reserva;
          this.f.idsReservas.setValue([this.data.reserva.id]);
          this.selectedReservas = [this.data.reserva];
        }
      }
    }
  }

  buildForm() {
    this.dataForm = this.fb.group({
      idsHoras: [null, [Validators.required]],
      fecha: [new Date(), [Validators.required]],
      tipoProgramacion: [null, [Validators.required]],
      isNuevo: [false]
    });
    this.horas = [];
  }

  async getConsultorioHorarios() {
    const data = {
      consultorioId: this.data.consultorioId,
      medicoUsuarioId: this.data.medicoUsuarioId,
      fecha: this.pipe.transform(this.dataForm.controls['fecha'].value, 'yyyy-MM-dd')
    };
    this.horarios = await lastValueFrom(this.consultorioHorarioService.getHorarios(data));
    if (this.horarios?.length > 0) {
      this.getHoras();
      this.getInhabilitacion();

    }
  }

  async getHoras() {
    const data = { ids: this.horarios.map((x: any) => { return x.consultorioHorarioId }), fechaReserva: this.pipe.transform(this.f.fecha.value, 'yyyy-MM-dd') };
    this.horas = await this.horasService.getHorasProgramacion(data);
    if (this.horas) {
      this.horas = this.horas.filter((x: any) => x.horarioValido == true && x.inhabilitado == false);
    } else {
      this.messageService.add({ severity: 'warn', summary: 'Alerta', detail: 'El consultorio no tiene horarios disponibles' });
    }
  }

  onChangeConsultorioHorario() {
    this.horas = [];
    this.f.idsHoras.setValue(null);
    this.getConsultorioHorarios();
  }

  saveData() {
    if (!this.dataForm.valid) {
      this.dataForm.markAllAsTouched();
      return;
    }
    this.dataForm.disable();
    if (this.verifiedVigencia) {
      this.saveProgramacion();
    }
    else {
      this.confirmationService.confirm({
        message: '<br>No se valido la vigencia del asegurado, la reserva se guardara con un estado de reserva. <br>¿Desea continuar?',
        header: 'Información',
        icon: 'pi pi-info-circle',
        acceptLabel: 'Si',
        accept: () => {
          this.saveProgramacion();
        },
        rejectLabel: 'No',
        reject: () => {
          this.dataForm.enable();
        },
      });
    }
  }

  async saveProgramacion() {
    const hora = this.horas.filter((x: any) => this.f.idsHoras.value.includes(x.id));
    const data = {
      fechaReserva: this.pipe.transform(this.f.fecha.value, 'yyyy-MM-dd'),
      observaciones: '',
      horaId: hora[0].id,
      aseguradoId: this.aseguradoSelected?.aseguradoId,
      consultorioHorarioId: hora[0].consultorioHorarioId,
      medicoUsuarioId: this.data.medicoUsuarioId,
      estadoReservaId: this.verifiedVigencia ? 2 : 1,
      fuenteRegistroId: 3,
      grupoFamiliarId: this.aseguradoSelected.grupoFamiliarId,
      tipoReserva: this.f.tipoProgramacion.value,
      isNuevo: this.f.isNuevo.value,
      consultorioAdscritoId: this.aseguradoSelected.consultorioId,
      consultorioAdscrito: this.aseguradoSelected.consultorio,
    };
    this.reservasService.post(data).subscribe({
      next: (x: any) => {
        this.close(true);
        this.messageService.add({ severity: 'success', summary: '¡Registro exitoso!', detail: 'Se guardo correctamente', });
      },
      error: () => {
        this.dataForm.enable();
        this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'No se pudo guardar el registro', });
      },
      complete: () => {
        this.dataForm.enable();
      },
    });
  }

  isDisabled(hora: any): boolean {
    const selectedHoras = this.dataForm.get('idsHoras')?.value || [];
    return (
      selectedHoras.length >= this.selectedReservas.length &&
      !selectedHoras.includes(hora.id)
    );
  }

  onTableSelectionChange(selectedItems: any[]) {
    this.selectedReservas = selectedItems;
    this.dataForm.get('idsHoras')?.setValue([]);
  }

  onListboxChange(event: any) {
    const selectedHoras = event.value;
    const lastSelected = selectedHoras[selectedHoras.length - 1];
    this.dataForm.get('idsHoras')?.setValue([lastSelected]);
  }

  onSelectionChange(event: any) {
    const newSelection = event;

    const maxSelections = newSelection.length;

    let selectedHoras = this.dataForm.get('idsHoras')?.value || [];
    if (selectedHoras.length > maxSelections) {
      selectedHoras = selectedHoras.slice(0, maxSelections);
    }

    this.dataForm.get('idsHoras')?.setValue(selectedHoras);
  }

  changeSelectionReservas() {
    const idsRes = this.selectedReservas.map((x: any) => x.id);
    this.f.idsReservas.setValue(idsRes);
  }

  async getInhabilitacion() {
    this.inhabilitaciones = await lastValueFrom(this.inhabilitacionService.getInhabilitacionesMedico(
      {
        centroMedicoId: this.data.centroMedicoId,
        medicoUsuarioId: this.data.medicoUsuarioId,
        fecha: this.pipe.transform(this.f.fecha.value, 'yyyy-MM-dd'),
        consultorioHorarioId: 0
      }
    ));
  }

  get f() {
    return this.dataForm.controls;
  }

  close(type: boolean) {
    this.verifiedVigencia = false;
    this.dataForm.enable();
    this.selectedReservas = [];
    this.dataForm.reset();
    this.toggle = false;
    this.aseguradoSelected = null;
    this.aseguradoAsignado = false;
    this.buildForm();
    this.onClosed.emit(type);
  }

  async selectAsegurado(item: any) {
    this.imageToShow = null;
    this.img = false;
    this.aseguradoAsignado = true;
    this.aseguradoSelected = await lastValueFrom(this.vigenciaService.getEstadoMora({ aseguradoId: item.aseguradoId }));
    if (this.aseguradoSelected) {

      this.getImagenAsegurado();
    }
  }

  async getImagenAsegurado() {
    const img = await lastValueFrom(this.aseguradosService.getImagenAsegurado({ aseguradoId: this.aseguradoSelected?.aseguradoId }));
    if (img?.imagen.length && img?.imagen != "Sin Fotografia") {
      this.aseguradoSelected.imagen = img?.imagen;
      this.createImageFromBlob();
    }
  }

  createImageFromBlob() {
    if (this.aseguradoSelected.imagen.length && this.aseguradoSelected.imagen != "Sin Fotografia") {
      const objectURL = 'data:image/png;base64,' + this.aseguradoSelected.imagen
      this.imageToShow = this.sanitizer.bypassSecurityTrustUrl(objectURL);
      this.img = true;
    } else {
      this.img = false;
    }
  }

  newSearch() {
    this.buildForm();
    this.aseguradoAsignado = false;
    this.aseguradoSelected = null;
  }

  getTipoProgramacion() {
    this.tiposProgramacion = [
      // { id: 12, descripcion: 'Medicina Familiar' },
      { id: 4, descripcion: 'Por Transferencia' },
    ];
    if (this.data.nivelAtencionId == 2 || this.data.nivelAtencionId == 3) {
      this.tiposProgramacion = [...this.tiposProgramacion,
      { id: 10, descripcion: 'Por Alta de Internación' },
      ];
    }
    this.tiposProgramacion = [...this.tiposProgramacion,
    { id: 11, descripcion: 'Por Control' },
    ];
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

  verifyVigencia() {
    if (this.aseguradoSelected) {
      this.openFormVerify = true;
      this.verifiedVigencia = false;
    }
  }

  handleCloseVerify($event: boolean) {
    this.openFormVerify = $event;
    if ($event) {
      this.openFormVerify = false;
      this.verifiedVigencia = true;
    }
  }


  onCalendarShow() {
    setTimeout(() => {
      this.getDataForCalendar(this.f.fecha.value);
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

    const fechaAUsar = fechaCalendario || new Date(this.f.fecha.value.getFullYear(), this.f.fecha.value.getMonth(), 1);

    const data = {
      consultorioId: this.data.consultorioId,
      medicoUsuarioId: this.data.medicoUsuarioId,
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
