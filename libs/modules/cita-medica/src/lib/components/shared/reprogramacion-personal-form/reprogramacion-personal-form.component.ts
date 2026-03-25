import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AseguradosService, ConsultorioHorarioService, HorarioService, HorasService, InhabilitacionService, ReporteService, ReservasService } from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { ConsultorioService } from '@pgr-cns/services/vigencia';
import { ConfirmationService, MessageService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-reprogramacion-personal-form',
  templateUrl: './reprogramacion-personal-form.component.html',
  styleUrls: ['./reprogramacion-personal-form.component.scss']
})
export class ReprogramacionPersonalFormComponent {
  @Input() toggle = false;
  @Input() data: any;
  @Input() showOptionsCitaMedica = false;
  @Output() onClosed = new EventEmitter();

  dataForm: FormGroup = this.fb.group({});
  horas: any = [];
  searchAsegurados = '';
  loadingGrid = false;
  selectedReservas: any[] = [];
  inhabilitaciones: any[] = [];

  reserva: any;
  imageToShow: any;
  img = false;
  asegurado: any;

  horaSelected: any;
  horarios: any;
  diasSemana: string[] = ['DOM', 'LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB'];
  consultorios: any = [];
  medicos: any = [];
  consultorioSelected: any;
  medicoSelected: any;

  dayStatusArray: any[] = [];

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private pipe: DatePipe,
    private consultorioHorarioService: ConsultorioHorarioService,
    private horasService: HorasService,
    private reservasService: ReservasService,
    private inhabilitacionService: InhabilitacionService,
    private confirmationService: ConfirmationService,
    private aseguradosService: AseguradosService,
    private sanitizer: DomSanitizer,
    private consultorioService: ConsultorioService,
    private horarioService: HorarioService,
    private reporteService: ReporteService
  ) {
    this.buildForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle && this.data) {
        if (!this.data?.consultorioId || this.showOptionsCitaMedica) {
          this.getConsultorios();
        }
        this.getConsultorioHorarios();
      }
    }
    if ('data' in changes) {
      if (this.toggle && this.data) {
        if (this.data.reserva) {
          this.reserva = this.data.reserva;
          this.f.idsReservas.setValue([this.data.reserva.id]);
          this.selectedReservas = [this.data.reserva];
          this.asegurado = this.data.reserva.asegurado;
          this.consultorioSelected = this.data ? this.data.reserva.consultorioHorario.consultorioId : null;
          this.medicoSelected = this.data.reserva.consultorioHorario.medicoUsuario ? this.data.reserva.consultorioHorario.medicoUsuario.id : null;
          if (this.asegurado) {
            this.getImagenAsegurado();
          }
        }
        this.img = false;
        this.imageToShow = null;
        if (this.data.viewImg) {
          this.imageToShow = this.data.imagen;
          this.img = true;
        }
      }
    }
  }

  async getImagenAsegurado() {
    if (this.asegurado?.imagen?.length && this.asegurado?.imagen != "Sin Fotografia") {
      this.createImageFromBlob();
    }
    else {
      const img = await lastValueFrom(this.aseguradosService.getImagenAsegurado({ aseguradoId: this.asegurado?.aseguradoId }));
      if (img?.imagen?.length && img?.imagen != "Sin Fotografia") {
        this.asegurado.imagen = img?.imagen;
        this.createImageFromBlob();
      }
    }
  }

  createImageFromBlob() {
    if (this.asegurado.imagen.length && this.asegurado.imagen != "Sin Fotografia") {
      const objectURL = 'data:image/png;base64,' + this.asegurado.imagen
      this.imageToShow = this.sanitizer.bypassSecurityTrustUrl(objectURL);
      this.img = true;
    } else {
      this.img = false;
    }
  }

  buildForm() {
    this.dataForm = this.fb.group({
      idsReservas: [null, [Validators.required]],
      idsHoras: [null, [Validators.required]],
      consultorioHorarioId: [null, [Validators.required]],
      fecha: [new Date(), [Validators.required]],
    });
    this.horas = [];
  }

  async getConsultorioHorarios() {
    let data;
    if (this.showOptionsCitaMedica) {
      data = {
        consultorioId: this.consultorioSelected,
        medicoUsuarioId: this.medicoSelected,
        fecha: this.pipe.transform(this.dataForm.controls['fecha'].value, 'yyyy-MM-dd')
      }
    } else {
      data = {
        consultorioId: this.data.consultorioId ? this.data.consultorioId : this.consultorioSelected,
        medicoUsuarioId: this.data.medicoUsuarioId ? this.data.medicoUsuarioId : this.medicoSelected,
        fecha: this.pipe.transform(this.dataForm.controls['fecha'].value, 'yyyy-MM-dd')
      };
    }
    this.horarios = await lastValueFrom(this.consultorioHorarioService.getHorarios(data));
    this.horarios = this.horarios.filter((x: any) => x.estado == true );
    if (this.horarios?.length > 0) {
      this.getHoras();
      this.getInhabilitacion();
    }
  }

  async getHoras() {
    const data = { ids: this.horarios.map((x: any) => { return x.consultorioHorarioId }), fechaReserva: this.pipe.transform(this.f.fecha.value, 'yyyy-MM-dd') };
    this.horas = this.data.consultorioId ? await this.horasService.getHorasProgramacion(data) : await this.horasService.getHorasTraspaso(data);
    if (this.horas) {
      this.horas = this.horas.filter((x: any) => x.horarioValido == true && x.inhabilitado == false);
    } else {
      this.messageService.add({ severity: 'warn', summary: 'Alerta', detail: 'El consultorio no tiene horarios disponibles' });
    }
  }

  onChangeConsultorioHorario() {
    this.horas = [];
    this.getHoras();
    this.getConsultorioHorarios();
  }

  saveData() {
    if (!this.dataForm.valid) {
      this.dataForm.markAllAsTouched();
      return;
    }
    if (this.selectedReservas.length == 0) {
      this.messageService.add({ severity: 'warn', summary: 'Alerta', detail: 'Seleccione al menos una reserva', });
      return;
    }
    if (this.selectedReservas.length != this.f.idsHoras.value.length) {
      this.messageService.add({ severity: 'warn', summary: 'Alerta', detail: 'La cantidad de reservas debe ser igual a la cantidad de horas seleccionadas', });
      return;
    }
    this.dataForm.disable();
    const fechaRepro = this.pipe.transform(this.reserva?.fechaReserva, 'yyyy-MM-dd');
    const fechaReserva = this.pipe.transform(this.f.fecha.value, 'yyyy-MM-dd');
    const consultorioOrigen = this.consultorios.find((x: any) => x.id === this.reserva?.consultorioHorario.consultorioId);
    const consultorioDestino = this.consultorios.find((x: any) => x.id === this.consultorioSelected);
    const medicoDestino = this.medicos.find((x: any) => x.id === this.medicoSelected);

    let mensaje = `<br /> Se realizará la reprogramación de una ficha desde: <br /><br />Consultorio: <b>${consultorioOrigen.descripcion}</b><br />
    Médico: <b>${this.reserva.consultorioHorario.medicoUsuario.nombres}</b><br /> Fecha/Hora: <b>${fechaRepro} ${this.reserva.hora.inicioDetalle}</b><br /> Ficha: <b>${this.reserva?.hora?.numero} </b><br><br>
      Al: <br /><br />Consultorio: <b>${consultorioDestino.descripcion}</b><br /> Médico: <b>${medicoDestino.nombres}</b><br /> Fecha/Hora: <b>${fechaReserva} ${this.horaSelected?.inicioDetalle}</b> <br />
      Ficha: <b>${this.horaSelected?.numero}</b> <br><br>¿Esta seguro de realizar la reprogramación?`;

    if(this.reserva.consultorioHorario.consultorioId == consultorioDestino.id){
        mensaje = `<br /> Se realizará la reprogramación de una ficha en el mismo consultorio de: <br /><br /> Médico: <b>${this.reserva.consultorioHorario.medicoUsuario.nombres}</b><br />
        Fecha/Hora: <b>${fechaRepro} ${this.reserva.hora.inicioDetalle}</b><br /> Ficha: <b>${this.reserva?.hora?.numero} </b><br><br>
      A: <br /><br />Médico: <b>${medicoDestino.nombres}</b><br /> Fecha/Hora: <b>${fechaReserva} ${this.horaSelected?.inicioDetalle}</b><br /> Ficha: <b>${this.horaSelected?.numero}</b> <br><br>
      ¿Esta seguro de realizar la reprogramación?`;

       if(this.reserva.consultorioHorario.medicoUsuario.id == medicoDestino.id){
          mensaje = `Esta seguro de realizar la reprogramación para el <b>${fechaReserva}</b>, ficha nro. <b>${this.horaSelected?.numero}</b> de hora <b>${this.horaSelected?.inicioDetalle}</b>?`;
       }
    }

    this.confirmationService.confirm({
      message: mensaje,
      header: 'ALERTA DE REPROGRAMACIÓN',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => {
        this.reprogramacion();

      },
      rejectLabel: 'No',
      reject: () => {
        this.dataForm.enable();
        return;
      },
    });

  }

  async reprogramacion() {
    const dataRepro = this.horas.filter((x: any) => this.f.idsHoras.value.includes(x.id)).map((x: any) => {
      return {
        consultorioHorarioId: x.consultorioHorarioId,
        horaId: x.id
      }
    });
    const data = {
      idsReservas: this.f.idsReservas.value,
      fecha: this.pipe.transform(this.f.fecha.value, 'yyyy-MM-dd'),
      dataReprogramacion: dataRepro
    };
    this.reservasService.postReprogramacion(data).subscribe({
      next: (x: any) => {
        this.print();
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

    this.horaSelected = this.horas.find((x: any) => x.id == lastSelected);
    this.f.consultorioHorarioId.setValue(this.horaSelected?.consultorioHorarioId);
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
    this.inhabilitaciones = [];
    const data = {
      centroMedicoId: this.data?.centroMedicoId,
      medicoUsuarioId: this.showOptionsCitaMedica ? this.medicoSelected : this.data.medicoUsuarioId,
      fecha: this.pipe.transform(this.f.fecha.value, 'yyyy-MM-dd'),
    }
    this.inhabilitaciones = await lastValueFrom(this.inhabilitacionService.getInhabilitacionesMedico(data));
  }

  get f() {
    return this.dataForm.controls;
  }

  close(type: boolean) {
    this.horas = [];
    this.consultorios = []
    this.medicos = []
    this.consultorioSelected = null
    this.medicoSelected = null
    this.dataForm.enable();
    this.selectedReservas = [];
    this.dataForm.reset();
    this.toggle = false;
    this.buildForm();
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

  horasSelected($event: any) {
    const hora = this.horas.find((x: any) => x.id == $event.value);
    this.dataForm.controls['consultorioHorarioId'].setValue(hora.consultorioHorarioId);
  }

  async getConsultorios() {
    const consultorioHorariosByCentroMedico = await lastValueFrom(this.consultorioHorarioService.
      getByCentroMedico({ centroMedicoId: this.data?.centroMedicoId }));
    if (consultorioHorariosByCentroMedico.length > 0) {
      const idsConsultorios = consultorioHorariosByCentroMedico.map((x: any) => { return x.consultorioId });
      this.consultorios = await lastValueFrom(this.consultorioService.getByIds({ ids: idsConsultorios }));
      if (!this.showOptionsCitaMedica) {
        this.consultorioSelected = this.consultorios ? this.consultorios.find((x: any) => x.id === this.data?.reserva.consultorioHorario.consultorioId) : this.data.consultorioId;
      }
      if (this.consultorioSelected > 0) {
        this.getMedicos();
        this.getConsultorioHorarios();
      }
    }
  }

  onChangeConsultorio() {
    this.horas = [];
    this.medicos = [];
    this.horarios = null;
    this.getConsultorioHorarios();
    this.getMedicos();
  }

  async getMedicos() {
    const data = {
      consultorioId: this.consultorioSelected,
      fecha: this.pipe.transform(this.f.fecha.value, 'yyyy-MM-dd')
    };
    this.medicos = await lastValueFrom(this.consultorioHorarioService.getMedicosByConsultorio(data));
    if (this.medicos.length > 0) {
      if(!this.showOptionsCitaMedica){
        this.medicoSelected = this.medicos.length == 1 ? this.medicos[0].id : 0;
      }
      if (this.medicoSelected) {
        this.onChangeMedico();
      }
    }
  }

  async print() {
    const res = await lastValueFrom(this.reservasService.getReservasByReferencia({ ReferenciaId: this.selectedReservas[0].id }));
    if (res) {
      this.reporteService.print(res);
    }
    else {
      this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'No se pudo imprimir la ficha, verifique los datos y vuelva a intentar' });
      this.getHoras();
    }
  }

  onChangeMedico() {
    this.horas = [];
    this.getConsultorioHorarios();
    //this.getHoras();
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
      consultorioId: this.showOptionsCitaMedica ? this.consultorioSelected : this.data.consultorioId,
      medicoUsuarioId: this.showOptionsCitaMedica ? this.medicoSelected : this.data.medicoUsuarioId,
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
