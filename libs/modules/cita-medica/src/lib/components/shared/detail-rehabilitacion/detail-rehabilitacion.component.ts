import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { ConsultorioHorarioService, HorasService, RehabilitacionService, ReporteService } from '@pgr-cns/services/cita-medica';
import { ConfirmationService, MessageService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-detail-rehabilitacion',
  templateUrl: './detail-rehabilitacion.component.html',
  styleUrls: ['./detail-rehabilitacion.component.scss']
})
export class DetailRehabilitacionComponent implements OnInit, OnChanges {
  @Input() toggle = false;
  @Input() data: any;
  @Input() action = 0;
  @Output() onClosed = new EventEmitter();
  title = 'Programaciones';
  buttonLabel = 'Confirmar';
  dateNow = Date.now();
  selectedReservas: any[] = [];
  loadingGrid = false;
  selectAll = false;

  horarios: any;
  diasSemana: string[] = ['DOM', 'LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB'];
  horas: any = [];
  fechaReserva: Date = new Date();
  fechaLunesSemana: Date = this.getMonday(new Date());
  diasSemanaPanel: string[] = ['LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB', 'DOM'];
  semanaActual: { nombre: string, fecha: number }[] = [];

  fichasSeleccionadas: any[] = [];
  openPreview = false;
  dataPreview: any;

  constructor(
    private rehabilitacionService: RehabilitacionService,
    private horasService: HorasService,
    private pipe: DatePipe,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
    private reporteService: ReporteService,
    private consultorioHorarioService: ConsultorioHorarioService
  ) {
    
  }

  ngOnInit() {
    this.generarSemanaActual();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.dateNow < Date.now()) {
        this.dateNow = Date.now();
      }
      if (this.data?.aseguradoId > 0) {
        this.getConsultorioHorarios();
        this.buildData();
      }
    }
    if ('action' in changes) {
      this.buttonLabel = this.action === 1 ? 'Eliminar' : 'Reprogramar';
      this.title = this.action === 1 ? 'Eliminar Programación' : 'Reprogramar reservas';
    }
  }

  buildData() {
    this.selectedReservas = [];
    const dataRes = this.data.reservas.find((x: any) => x.reservaId == this.data.reservaId);
    const valid = this.isReservaHabilitada(dataRes);
    if (valid) {
      this.selectedReservas.push(dataRes);
    }
  }

  confirm() {
    if (this.selectedReservas.length == 0) {
      return;
    }
    const msj = this.action === 1 ? '¿Desea eliminar la ficha?' : '¿Desea reprogramar la ficha?';
    this.confirmationService.confirm({
      message: msj,
      header: 'Confirmación de Reserva',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => {
        if (this.action === 1) {
          this.rehabilitacionService.deleteReservas(this.selectedReservas.map((y: any) => y.reservaId))
            .subscribe((resp: any) => {
              this.close(true);
            });
        }
        if (this.action === 2) {
          this.saveReprogramacion();
        }
      },
      rejectLabel: 'No',
      reject: () => { return; },
    });
  }

  getEstadoDescripcion(estado: number): string {
    switch (estado) {
      case 1:
      case 2:
        return 'Pendiente';
      case 3:
        return 'Atendido';
      case 4:
        return 'No Atendido';
      default:
        return '';
    }
  }

  isReservaHabilitada(item: any): boolean {
    if (!item.fechaReserva) return false;
    const fechaReserva = new Date(item.fechaReserva);
    const hoy = new Date();
    fechaReserva.setHours(0, 0, 0, 0);
    hoy.setHours(0, 0, 0, 0);
    if (this.action == 1) {
      return (item.estadoReservaId !== 3 && item.estadoReservaId !== 4) && fechaReserva >= hoy;
    }
    if (this.action == 2) {
      return (item.estadoReservaId !== 3 && item.estadoReservaId !== 4);
    }
    return false;
  }


  onSelectAllChange(event: any) {
    if (event.checked) {
      this.selectedReservas = this.data?.reservas?.filter((item: any) => this.isReservaHabilitada(item)) || [];
    } else {
      this.selectedReservas = [];
    }
  }

  addDay(cant: number) {
    if (cant === 0) {
      this.fechaReserva = new Date();
      this.fechaLunesSemana = this.getMonday(this.fechaReserva);
    } else {
      this.fechaLunesSemana.setDate(this.fechaLunesSemana.getDate() + (cant * 7));
      this.fechaReserva = new Date(this.fechaLunesSemana);
    }
    this.generarSemanaActual();
    this.getHoras();
  }

  async getConsultorioHorarios() {
    const data = {
      consultorioId: this.data.consultorioId,
      medicoUsuarioId: this.data.medicoUsuarioId,
      fecha: this.pipe.transform(this.fechaReserva, 'yyyy-MM-dd')
    };
    this.horarios = await lastValueFrom(this.consultorioHorarioService.getHorarios(data));
    if (this.horarios?.length > 0) {
      this.getHoras();
    }
  }

  async getHoras() {
    const fechaLunesSemana = this.getMonday(this.fechaReserva);
    const fechaDomingoSemana = new Date(fechaLunesSemana);
    fechaDomingoSemana.setDate(fechaLunesSemana.getDate() + 6);
    const data = { ids: this.horarios?.map((x: any) => { return x.consultorioHorarioId }), fechaInicio: this.pipe.transform(fechaLunesSemana, 'yyyy-MM-dd'), fechaFin: this.pipe.transform(fechaDomingoSemana, 'yyyy-MM-dd') };
    this.horas = await lastValueFrom(this.horasService.getHorasRehabilitacion(data));

    // Agregar propiedad isFechaPasada a todos los días
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    this.horas = this.horas.map((hora: any) => {
      hora.diaSemana = hora.diaSemana.map((d: any) => {
        // Determinar si la fecha es pasada
        const fechaReserva = new Date(d.fechaReserva);
        fechaReserva.setHours(0, 0, 0, 0);
        d.isFechaPasada = fechaReserva < hoy;
        return d;
      });
      return hora;
    });

    if (this.fichasSeleccionadas.length > 0) {

      this.horas = this.horas.map((hora: any) => {
        hora.diaSemana = hora.diaSemana.map((d: any) => {
          d.selected = this.fichasSeleccionadas.some(x => {
            return (
              x.fechaReserva === d.fechaReserva &&
              x.horaId === d.horaId &&
              x.consultorioHorarioId === d.consultorioHorarioId
            );
          });
          return d;
        });
        return hora;
      });
    }
  }

  getMonday(date: Date): Date {
    const d = new Date(date);
    const day = d.getDay() === 0 ? 7 : d.getDay();
    d.setDate(d.getDate() - (day - 1));
    d.setHours(0, 0, 0, 0);
    return d;
  }

  selectDate() {
    this.fechaLunesSemana = this.getMonday(this.fechaReserva);
    this.generarSemanaActual();
    this.getHoras();
  }

  generarSemanaActual() {
    const lunes = new Date(this.fechaLunesSemana);
    this.semanaActual = [];
    for (let i = 0; i < 7; i++) {
      const fecha = new Date(lunes);
      fecha.setDate(lunes.getDate() + i);
      this.semanaActual.push({
        nombre: this.diasSemanaPanel[i],
        fecha: fecha.getDate()
      });
    }
  }

  getDiaSemana(item: any, nombreDia: string) {
    return item?.diaSemana?.filter((d: any) => d.dia === nombreDia);
  }

  selectFicha(dia: any) {
    const hoy = new Date();
    const fechaReserva = new Date(dia.fechaReserva);
    hoy.setHours(0, 0, 0, 0);
    fechaReserva.setHours(0, 0, 0, 0);
    if (fechaReserva < hoy) {
      this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'No puede seleccionar una fecha pasada', });
      return;
    }
    const numeroAtenciones = this.selectedReservas.length;
    if (this.fichasSeleccionadas.length >= numeroAtenciones && !dia.selected) {
      this.messageService.add({ severity: 'warn', summary: 'Error', detail: `Solo puede seleccionar ${numeroAtenciones} fichas`, });
      return;
    }
    if (!dia.selected) {
      dia.selected = true;
      this.fichasSeleccionadas.push(dia);
    } else {
      this.fichasSeleccionadas = this.fichasSeleccionadas.filter(x => {
        return !(
          x.fechaReserva === dia.fechaReserva &&
          x.horaId === dia.horaId &&
          x.consultorioHorarioId === dia.consultorioHorarioId
        );
      });
      dia.selected = false;
    }
  }

  handleClosePreview($event: boolean) {
    this.openPreview = $event;
    if ($event) {
      this.openPreview = false;
      this.saveReprogramacion();
    }
  }

  saveReprogramacion() {
    const idsReservas = this.selectedReservas.map((y: any) => y.reservaId);
    const data = {
      rehabilitacionId: this.data.id,
      idsReservas: idsReservas,
      dataReprogramacion: this.fichasSeleccionadas
    }
    this.rehabilitacionService.postReprogramacionSesiones(data).subscribe({
      next: (x: any) => {
        this.close(true);
        this.printFichaRehabilitacion(x);
        this.messageService.add({ severity: 'success', summary: '¡Registro exitoso!', detail: 'Se guardo correctamente', });
      },
      error: () => {
        this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'No se pudo guardar el registro', });
      },
    });
  }

  async printFichaRehabilitacion(dataRehabilitacion: any) {
    const data = {
      regional: this.data.regional,
      centroMedico: this.data.centroMedico,
      consultorio: this.data.consultorio,
      paciente: `${dataRehabilitacion?.asegurado?.nombres} ${dataRehabilitacion?.asegurado?.paterno} ${dataRehabilitacion?.asegurado?.materno}`,
      medico: this.data.nombres,
      cantidadProgramacion: dataRehabilitacion.cantidadProgramaciones,
      fichas: dataRehabilitacion.reservas,
      userInfo: dataRehabilitacion.usuarioCreacion
    };
    this.reporteService.printFichaRehabilitacion(data);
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

  validateButton(): boolean {
    if (this.action == 1) {
      return this.selectedReservas.length === 0;
    }
    if (this.action == 2) {
      return this.selectedReservas.length !== this.fichasSeleccionadas.length;
    }
    return false;
  }

  close(type: boolean) {
    this.toggle = false;
    this.selectAll = false;
    this.selectedReservas = [];
    this.fichasSeleccionadas = [];
    this.onClosed.emit(type);
  }
}
