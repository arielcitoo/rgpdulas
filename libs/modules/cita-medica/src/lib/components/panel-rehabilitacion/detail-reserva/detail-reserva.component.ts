import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AseguradosService, RehabilitacionService, ReporteService, ReservasService } from '@pgr-cns/services/cita-medica';
import { ConfirmationService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-detail-reserva',
  templateUrl: './detail-reserva.component.html',
  styleUrls: ['./detail-reserva.component.scss']
})
export class DetailReservaComponent implements OnChanges {
  @Input() toggle = false;
  @Input() data: any;
  @Input() consultorioHorario: any;
  @Output() onClosed = new EventEmitter();

  title = 'Detalle de la reserva';
  asegurado: any;
  dataRehabilitacion: any;
  openDetailRehabilitacion = false;
  action = 0;
  viewUserCreacion = false;
  dataUserCreation: any;
  constructor(
    private aseguradosService: AseguradosService,
    private rehabilitacionService: RehabilitacionService,
    private reporteService: ReporteService,
    private confirmationService: ConfirmationService,
    private reservasService: ReservasService
  ) {
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.data?.aseguradoId > 0) {
        this.title = `Sesión ${this.data?.numeroSesion}/${this.data?.cantidadSesiones}`;
        this.getDataRehabilitacion();
        this.getDataAsegurado();
      }
    }
  }

  getDataRehabilitacion() {
    this.rehabilitacionService.getDetail({ reservaId: this.data.reservaId, rehabilitacionId: this.data.rehabilitacionId }).subscribe((resp: any) => {
      this.dataRehabilitacion = resp;
      this.dataRehabilitacion.centroMedico = this.consultorioHorario.centroMedico;
      this.dataRehabilitacion.consultorio = this.consultorioHorario.consultorio;
      this.dataRehabilitacion.reservaId = this.data.reservaId;
      this.dataRehabilitacion.medico = this.consultorioHorario.nombres;
    });
  }

  async getDataAsegurado() {
    this.asegurado = await lastValueFrom(this.aseguradosService.getEstadoMora({ aseguradoId: this.data.aseguradoId }));
  }

  close(type: boolean) {
    this.viewUserCreacion = false;
    this.dataUserCreation = null;
    this.toggle = false;
    this.onClosed.emit(type);
  }

  deleteReserva() {
    this.openDetailRehabilitacion = true;
    this.action = 1;
  }

  reprogramarReserva() {
    this.openDetailRehabilitacion = true;
    this.action = 2;
  }

  imprimirReserva() {
    if (this.dataRehabilitacion) {
      const data = {
        regional: this.consultorioHorario?.regional,
        centroMedico: this.consultorioHorario.centroMedico,
        consultorio: this.consultorioHorario.consultorio,
        paciente: `${this.dataRehabilitacion?.asegurado?.nombres} ${this.dataRehabilitacion?.asegurado?.paterno} ${this.dataRehabilitacion?.asegurado?.materno}`,
        medico: this.consultorioHorario.nombres,
        cantidadProgramacion: this.dataRehabilitacion.cantidadProgramaciones,
        fichas: this.dataRehabilitacion.reservas,
        userInfo: this.dataRehabilitacion.usuarioCreacion
      };
      this.reporteService.printFichaRehabilitacion(data);
    }
  }

  handleCloseDetalleRehabilitacion($event: boolean) {
    this.openDetailRehabilitacion = $event;
    if ($event) {
      this.openDetailRehabilitacion = false;
      this.close(true);
    }
  }

  validateReservas() {
    this.confirmationService.confirm({
      message: `<br />¿Esta seguro de confirmar las sesiones de rehabilitación?`,
      header: 'Confirmación de Reserva',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => {
        this.rehabilitacionService.putEstado({ rehabilitacionId: this.data.rehabilitacionId }).subscribe({
          next: (x: any) => {
            this.close(true);
          }
        });
      },
      rejectLabel: 'No',
      reject: () => { return; },
    });
  }

  viewUserCreation() {
    this.viewUserCreacion = !this.viewUserCreacion;
    this.reservasService.getUserCreation({ id: this.dataRehabilitacion?.reservaId }).subscribe({
      next: async (x: any) => {
        this.dataUserCreation = x;
      }
    });
  }
}

