import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { ConsultorioHorarioService, HorasService, RehabilitacionService } from '@pgr-cns/services/cita-medica';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-reprogramacion-reservas',
  templateUrl: './reprogramacion-reservas.component.html',
  styleUrls: ['./reprogramacion-reservas.component.scss'],
})
export class ReprogramacionReservasComponent implements OnChanges {
  @Input() toggle = false;
  @Input() data: any;
  @Output() onClosed = new EventEmitter();
  title = 'Reprogramación de Reservas Rehabilitación';

  dateReserva = new Date();
  dateReprogramacion = new Date();

  fichasSeleccionadas: any[] = [];
  loadingGrid = false;
  selectAll = false;
  horaReservas: any[] = [];
  horarios: any[] = [];
  horas: any[] = [];
  diasSemana: string[] = ['DOM', 'LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB'];
  selectedReservas: any[] = [];

  constructor(
    private pipe: DatePipe,
    private rehabilitacionService: RehabilitacionService,
    private horasService: HorasService,
    private consultorioHorarioService: ConsultorioHorarioService,
    private messageService: MessageService,

  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.dateReserva < new Date()) {
        this.dateReserva = new Date();
      }
      if (this.data) {
        this.getDataHorasReserva();
        this.getConsultorioHorarios();
      }
    }
  }

  getDataHorasReserva() {
    const data = {
      consultorioId: this.data.consultorioId,
      medicoUsuarioId: this.data.medicoUsuarioId,
      fechaReserva: this.pipe.transform(this.dateReserva, 'yyyy-MM-dd')

    };
    this.rehabilitacionService.getReservasMedicoDate(data).subscribe((response: any) => {
      this.horaReservas = response;
      if (this.selectedReservas.length > 0) {
        this.horaReservas = this.horaReservas.map((hora: any) => {
          hora.reservas = hora.reservas.map((d: any) => {
            d.selected = this.selectedReservas.some(x => { return (x.reservaId === d.reservaId); });
            return d;
          });
          return hora;
        });
      }
    });
  }

  getDataHorasReprogramacion() {
    const data = {
      ids: this.horarios.map((x: any) => { return x.consultorioHorarioId }),
      fechaReserva: this.pipe.transform(this.dateReprogramacion, 'yyyy-MM-dd')
    };
    this.horasService.getHorasRehabilitacionDate(data).subscribe((response: any) => {
      this.horas = response;
      if (this.horas) {
        this.horas.map((hora: any) => {
          hora.fichas = [];
          for (let i = 0; i < hora.cantidadAtenciones; i++) {
            const ficha = {
              numero: i + 1,
              horaId: hora.horaId,
              consultorioHorarioId: hora.consultorioHorarioId,
              medicoUsuarioId: this.data.medicoUsuarioId,
              fechaReserva: hora.fechaReserva,
              disabled: i < hora.fichasAsignadas,
              adicional: hora.adicional,
              fichasAsignadas: hora.fichasAsignadas
            };
            hora.fichas.push(ficha);
          }
        });
        if (this.fichasSeleccionadas.length > 0) {
          this.horas = this.horas.map((hora: any) => {
            hora.fichas = hora.fichas.map((d: any) => {
              d.selected = this.fichasSeleccionadas.some(x => {
                return (
                  x.numero === d.numero &&
                  x.fechaReserva === d.fechaReserva &&
                  x.horaId === d.horaId &&
                  x.consultorioHorarioId === d.consultorioHorarioId
                );
              });
              d.selected = hora.cantidadAtenciones > d.fichasAsignadas ? d.selected : false;
              if (!d.selected) {
                this.fichasSeleccionadas = this.fichasSeleccionadas.filter(x => {
                  return !(
                    x.numero === d.numero &&
                    x.fechaReserva === d.fechaReserva &&
                    x.horaId === d.horaId &&
                    x.consultorioHorarioId === d.consultorioHorarioId
                  );
                });
              }
              return d;
            });
            return hora;
          });
        }
      }
      console.log(this.horas);
    });
  }

  onSelectAllChange(event: any) {
    if (event.checked) {
      this.selectedReservas = this.data?.reservas?.filter((item: any) => this.isReservaHabilitada(item)) || [];
    } else {
      this.selectedReservas = [];
    }
  }

  isReservaHabilitada(item: any): boolean {
    if (!item.fechaReserva) return false;
    const fechaReserva = new Date(item.fechaReserva);
    const hoy = new Date();
    fechaReserva.setHours(0, 0, 0, 0);
    hoy.setHours(0, 0, 0, 0);
    return (item.estadoReservaId !== 3 && item.estadoReservaId !== 4);
  }

  selectDate() {
    this.getDataHorasReserva()
  }

  selectDateReprogramacion() {
    this.getConsultorioHorarios()
  }

  getConsultorioHorarios() {
    const data = {
      consultorioId: this.data.consultorioId,
      medicoUsuarioId: this.data.medicoUsuarioId,
      fecha: this.pipe.transform(this.dateReprogramacion, 'yyyy-MM-dd')
    };
    this.consultorioHorarioService.getHorarios(data).subscribe((response) => {
      this.horarios = response;
      if (this.horarios?.length > 0) {
        this.getDataHorasReprogramacion();
      }
    });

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

  getNumeroArray(cantidad: number): number[] {
    return Array.from({ length: cantidad }, (_, i) => i + 1);
  }

  selectFicha(hora: any) {
    const hoy = new Date();
    const fechaReserva = new Date(hora.fechaReserva);
    hoy.setHours(0, 0, 0, 0);
    fechaReserva.setHours(0, 0, 0, 0);
    if (fechaReserva < hoy) {
      this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'No puede seleccionar una fecha pasada', });
      return;
    }
    const numeroAtenciones = this.selectedReservas.length;
    if (this.fichasSeleccionadas.length >= numeroAtenciones && !hora.selected) {
      this.messageService.add({ severity: 'warn', summary: 'Error', detail: `Solo puede seleccionar ${numeroAtenciones} fichas`, });
      return;
    }
    if (!hora.selected) {
      hora.selected = true;
      this.fichasSeleccionadas.push(hora);
    } else {
      this.fichasSeleccionadas = this.fichasSeleccionadas.filter(x => {
        return !(
          x.fechaReserva === hora.fechaReserva &&
          x.horaId === hora.horaId &&
          x.consultorioHorarioId === hora.consultorioHorarioId
        );
      });
      hora.selected = false;
    }
  }

  selectReserva(res: any) {
    if (!res.selected) {
      res.selected = true;
      this.selectedReservas.push(res);
    } else {
      res.selected = false;
      this.selectedReservas = this.selectedReservas.filter(x => {
        return !(x.reservaId === res.reservaId);
      });
    }
    this.verifySelection(res);
  }

  verifySelection(res: any) {
    const hora = this.horaReservas.find(h => h.horaId === res.horaId);
    if (hora) {
      hora.selected = hora.reservas.every((r: any) => r.selected === true);
    }
  }

  toggleAllReservasFila(event: any, item: any) {
    item.selected = event.checked;
    if (item.reservas) {
      item.reservas.forEach((res: any) => {
        if (event.checked && !res.selected) {
          res.selected = true;
          this.selectedReservas.push(res);
        } else if (!event.checked && res.selected) {
          // Deseleccionar si está seleccionado
          res.selected = false;
          this.selectedReservas = this.selectedReservas.filter(x => x.reservaId !== res.reservaId);
        }
      });
    }
  }

  confirm() {
    if (this.selectedReservas?.length === 0) {
      this.messageService.add({ severity: 'warn', summary: 'Alerta', detail: 'Debe seleccionar al menos una reserva para reprogramar' });
      return;
    }
    if (this.fichasSeleccionadas.length !== this.selectedReservas.length) {
      this.messageService.add({ severity: 'warn', summary: 'Alerta', detail: 'Debe seleccionar la misma cantidad de fichas y reservas' });
      return;
    }

    const idsReservas = this.selectedReservas.map((y: any) => y.reservaId);
    const data = {
      rehabilitacionId: 0,
      idsReservas: idsReservas,
      dataReprogramacion: this.fichasSeleccionadas
    }
    this.rehabilitacionService.postReprogramacionSesionesWithCustomErrorHandling(data).subscribe({
      next: (x: any) => {
        this.close(true);
        this.messageService.add({ severity: 'success', summary: '¡Registro exitoso!', detail: 'Se reprogramo correctamente', });
      },
      error: (error) => {
        this.messageService.add({ severity: 'warn', summary: 'Datos inválidos', detail: error?.detail, });
        this.getDataHorasReprogramacion();
      },
    });
  }

  close(type: boolean) {
    this.toggle = false;
    this.selectAll = false;
    this.horaReservas = this.selectedReservas = [];
    this.horas = this.fichasSeleccionadas = [];
    this.dateReserva = this.dateReprogramacion = new Date();
    this.onClosed.emit(type);
  }
}
