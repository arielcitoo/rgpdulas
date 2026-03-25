import { ConsultorioHorario } from './../../../models/ConsultorioHorario';
import { Medico } from './../../../models/Medico';
import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { ConsultorioHorarioService, HorarioService, HorasService, InhabilitacionService, KardexService, ReservasService } from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { ConsultorioService } from '@pgr-cns/services/vigencia';
import { ConfirmationService, MessageService } from 'primeng/api';
import { last, lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-reprogramacion-form',
  templateUrl: './reprogramacion-form.component.html',
  styleUrls: ['./reprogramacion-form.component.scss']
})

export class ReprogramacionFormComponent implements OnInit {
  @Input() toggle = false;
  @Input() data: any;
  @Input() showOptionsCitaMedica = false;
  @Output() onClosed = new EventEmitter();

  dataForm: FormGroup = this.fb.group({});
  horas: any = [];
  searchAsegurados = '';
  listaReservas: any = [];
  listaReservasCopy: any = [];
  loadingGrid = false;
  selectedReservas: any[] = [];
  inhabilitaciones: any[] = [];
  horarios: any;
  diasSemana: string[] = ['DOM', 'LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB'];
  consultorios: any[] = [];
  consultorioSelected: any;
  medicos: any[] = [];
  medicoSelected: any;
  dayStatusArray: any[] = [];


  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private kardexService: KardexService,
    private pipe: DatePipe,
    private consultorioHorarioService: ConsultorioHorarioService,
    private horasService: HorasService,
    private reservasService: ReservasService,
    private inhabilitacionService: InhabilitacionService,
    private confirmationService: ConfirmationService,
    private consultorioService: ConsultorioService,
    private horarioService: HorarioService
  ) {
    this.buildForm();
  }

  ngOnInit(): void {
    //
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle && this.data) {
        this.consultorioSelected = (this.consultorioSelected === undefined) ? this.data.consultorioId : this.consultorioSelected;
        this.medicoSelected = this.data ? this.data.medicoUsuarioId : this.medicoSelected;
        this.buildForm();
        this.getConsultorios();
        this.getListaReservas();
        this.getConsultorioHorarios();
      }
    }
    if ('data' in changes) {
      if (this.toggle && this.data) {
        this.getListaReservas();
      }
    }
  }

  buildForm() {
    this.dataForm = this.fb.group({
      idsReservas: [null, [Validators.required]],
      idsHoras: [null, [Validators.required]],
      // consultorioHorarioId: [null, [Validators.required]],
      fecha: [new Date(), [Validators.required]],
      consultorioSelected: this.consultorioSelected,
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
      };
    } else {
      data = {
        consultorioId: this.data.consultorioId,
        medicoUsuarioId: this.data.medicoUsuarioId,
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
    this.horas = await this.horasService.getHorasTraspaso(data);
    if (this.horas) {
      this.horas = this.horas.filter((x: any) => x.horarioValido == true && x.inhabilitado == false);
    } else {
      this.messageService.add({ severity: 'warn', summary: 'Alerta', detail: 'El consultorio no tiene horarios disponibles' });
    }
  }

  onChangeHorario() {
    this.horas = [];
    this.f.idsHoras.setValue(null);
    this.getConsultorioHorarios();
    this.getHoras();
  }

  onChangeConsultorioHorario() {
    this.horas = [];
    this.getHoras();
    this.getConsultorioHorarios();
  }


  onChangeConsultorio() {
    this.horas = [];
    this.medicos = [];
    this.horarios = null;
    this.getConsultorioHorarios();
    this.getMedicos();
  }

  async getListaReservas() {
    this.listaReservasCopy = this.listaReservas = await lastValueFrom(this.kardexService.getReservasByConsultorio({
      consultorioId: this.data?.consultorioId,
      medicoUsuarioId: this.data?.medicoUsuarioId,
      fechaReserva: this.pipe.transform(this.data?.fechaReserva, 'yyyy-MM-dd')
    }));

    if (this.listaReservasCopy.length > 0) {
      this.listaReservasCopy = this.listaReservas = this.listaReservasCopy.filter((x: any) => x.estadoReservaId < 3);
    }
  }

  filterReservas() {
    if (this.searchAsegurados != '') {
      const horas = this.listaReservasCopy.filter((x: any) =>
        `${x.asegurado?.nombres} ${x.asegurado?.paterno} ${x.asegurado?.materno}`.includes(this.searchAsegurados.toUpperCase())
        || `${x.datosAsegurado.matriculaTitular}`.includes(this.searchAsegurados.toUpperCase())
        || `${x.asegurado.documentoIdentidad}`.includes(this.searchAsegurados.toUpperCase())
      );
      if (horas.length == 0) {
        this.messageService.add({ severity: 'warn', summary: 'Alerta', detail: 'No se encontraron registros', });
      } else {
        this.listaReservas = horas;
      }
    }
    else {
      this.listaReservas = this.listaReservasCopy;
    }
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
    const fechaRepro = this.pipe.transform(this.data?.fechaReserva, 'dd/MM/yyyy');
    const fechaReserva = this.pipe.transform(this.f.fecha.value, 'dd/MM/yyyy');
    const consultorioDestino = this.consultorios.find((x: any) => x.id === this.consultorioSelected);
    const medicoDestino = this.medicos.find((x: any) => x.id === this.medicoSelected);

    let mensaje = `<br /> Se realizará la reprogramación de <b> ${this.f.idsReservas.value.length} reserva(s) </b> desde: <br /><br />Consultorio:
    <b>${this.data.consultorioHorarioId.consultorio}</b><br /> Médico: <b>${this.data.consultorioHorarioId.nombres}</b><br /> Fecha:<b>${fechaRepro}</b><br><br>
      Al: <br /><br />Consultorio: <b>${consultorioDestino.descripcion}</b><br /> Médico: <b>${medicoDestino.nombres}</b><br /> Fecha:<b>${fechaReserva}</b><br><br>
      ¿Esta seguro de realizar la reprogramación?`;

    if(this.data.consultorioHorarioId.consultorioId == consultorioDestino.id){
        mensaje = `<br /> Se realizará la reprogramación en el mismo consultorio de <b> ${this.f.idsReservas.value.length} reserva(s) </b> de: <br /><br />
        Médico: <b>${this.data.consultorioHorarioId.nombres}</b><br /> Fecha:<b>${fechaRepro}</b><br><br>
      A: <br /><br />Médico: <b>${medicoDestino.nombres}</b><br /> Fecha:<b>${fechaReserva}</b><br><br>¿Esta seguro de realizar la reprogramación?`;
       if(this.data.consultorioHorarioId.medicoUsuarioId == medicoDestino.id){
          mensaje = `Se realizará la reprogramación de <b>${this.f.idsReservas.value.length} reserva(s) </b> con el siguiente detalle: <br /><br /> `;
          const selectedHoras = this.dataForm.get('idsHoras')?.value || [];
          this.selectedReservas.forEach((x: any, index: number)=>{
            const selectRepro = this.horas.find((y: any) => y.id === selectedHoras[index]);
            mensaje += `Ficha N° <b>${x.hora.numero}</b> del <b>${fechaRepro} ${x.hora.inicioDetalle}</b>&nbsp;&nbsp; a &nbsp;&nbsp; Ficha N° <b>${selectRepro.numero}</b>
            del <b>${fechaReserva} ${selectRepro.inicioDetalle}</b> <br/>`;
          });
       }
    }

    this.confirmationService.confirm({
      message: mensaje,
      header: 'ALERTA DE REPROGRAMACIÓN',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => { this.reprogramacion(); },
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
    const maxSelections = this.selectedReservas.length;

    if (selectedHoras.length > maxSelections) {
      selectedHoras.pop();
      this.dataForm.get('idsHoras')?.setValue([...selectedHoras]);
    }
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

  async getConsultorios() {
    const consultorioHorariosByCentroMedico = await lastValueFrom(this.consultorioHorarioService.
      getByCentroMedico({ centroMedicoId: this.data?.centroMedicoId }));
    if (consultorioHorariosByCentroMedico.length > 0) {
      const idsConsultorios = consultorioHorariosByCentroMedico.map((x: any) => { return x.consultorioId });
      this.consultorios = await lastValueFrom(this.consultorioService.getByIds({ ids: idsConsultorios }));
      this.consultorioSelected = this.consultorios.length == 1 ? this.consultorios[0].id : 0;
      if (this.showOptionsCitaMedica) {
        this.consultorioSelected = this.consultorios ? this.consultorios.find((x: any) => x.id === this.data?.consultorioId).id : this.data.consultorioId;
      }
      if (this.consultorioSelected > 0) {
        this.getMedicos();
        this.getConsultorioHorarios();
      }
    }
  }

  get f() {
    return this.dataForm.controls;
  }

  close(type: boolean) {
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

  async getMedicos() {
    const data = {
      consultorioId: this.consultorioSelected,
      fecha: this.pipe.transform(this.f.fecha.value, 'yyyy-MM-dd')
    };
    this.medicos = await lastValueFrom(this.consultorioHorarioService.getMedicosByConsultorio(data));
    if (this.medicos.length > 0) {
      this.medicoSelected = this.medicos.length == 1 ? this.medicos[0].id : this.medicoSelected ? this.medicoSelected : 0;
      if (this.medicoSelected) {
        this.onChangeMedico();
      }
    }
  }

  onChangeMedico() {
    this.horas = [];
    this.getConsultorioHorarios();
    // this.getHoras();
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
