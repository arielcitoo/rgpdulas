import { DatePipe } from '@angular/common';
import { Component, ElementRef, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { RehabilitacionService, ReporteService } from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { ConsultorioService } from '@pgr-cns/services/vigencia';
import { ConfirmationService, MessageService } from 'primeng/api';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-busqueda-reservas-rehabilitacion',
  templateUrl: './busqueda-reservas-rehabilitacion.component.html',
  styleUrls: ['./busqueda-reservas-rehabilitacion.component.scss']
})
export class BusquedaReservasRehabilitacionComponent implements OnInit {
  @Input() toggle = false;
  @Input() data: any;
  @Input() action = 0;
  @Output() onClosed = new EventEmitter();

  title = 'Programaciones de Rehabilitación';
  listReservas: any[] = [];
  search = '';
  loadingGrid = false;
  allConsultorios: any = [];
  mostrarAlerta = false;

  openFormReprogramacion = false;
  dataReprogramacion: any;

  constructor(
    private consultorioService: ConsultorioService,
    private el: ElementRef,
    private pipe: DatePipe,
    private reporteService: ReporteService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
    private rehabilitacionService: RehabilitacionService
  ) {
  }

  ngOnInit(): void {
    this.getDataDropdowns();
    this.listReservas = [];
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes && this.toggle) {
      this.listReservas = [];
      this.search = '';
      this.mostrarAlerta = false;

      setTimeout(() => {
        const elemenForm = this.el.nativeElement.querySelectorAll(`.txtSearch`);
        if (elemenForm.length > 0) {
          elemenForm[0].focus();
        }
      }, 500);
    }
  }

  getDataDropdowns() {
    forkJoin([
      this.consultorioService.getAllConsultorios({}),
    ]).subscribe((allResult: any) => {
      this.allConsultorios = allResult[0];
    });
  }

  getData() {
    this.listReservas = [];
    this.mostrarAlerta = true;
    if (this.search != '') {
      this.rehabilitacionService.searchReservas(
        { centroMedicoId: this.data.centroMedicoId, search: this.search }
      ).subscribe((res: any) => {
        this.listReservas = res;
        if (this.listReservas.length > 0) {
          this.listReservas = this.listReservas.map((x: any) => {
            x.consultorio = this.getConsultorioDescripcion(x.consultorioId)?.descripcion;;
            return x;
          });
        }
      });
    }
  }

  close(type: boolean) {
    this.toggle = false;
    this.listReservas = [];
    this.onClosed.emit(type);
  }

  toggleExpand(index: number) {
    this.listReservas.forEach((item, i) => {
      if (i !== index) {
        item.expanded = false;
      }
    });
    this.listReservas[index].expanded = !this.listReservas[index].expanded;
  }

  getConsultorioDescripcion(id: number) {
    const cons = this.allConsultorios.find((x: any) => x.id == id);
    return cons;
  }


  verificarEliminacion(res: any) {
    if (res) {
      const fechaActual = this.pipe.transform(new Date(), 'yyyy-MM-dd');
      const fecha = this.pipe.transform(Date.parse(res.fechaReserva), 'yyyy-MM-dd');
      return (this.action === 0 && res.estadoReservaId != 3 && new Date(Date.parse(`${fecha}`)) >= new Date(Date.parse(`${fechaActual}`)));

    }
    return false;
  }

  async print(reha: any) {
    if (reha) {
      const data = {
        regional: this.data?.regional,
        centroMedico: this.data.centroMedico,
        consultorio: this.data.consultorio,
        paciente: `${reha?.asegurado?.nombres} ${reha?.asegurado?.paterno} ${reha?.asegurado?.materno}`,
        medico: this.data.medicoUsuario,
        cantidadProgramacion: reha.cantidadProgramaciones,
        fichas: reha.reservas,
        userInfo: reha.usuarioCreacion
      };
      this.reporteService.printFichaRehabilitacion(data);
    }
  }

  delete(rehabilitacion: any, res: any) {
    const msj = `<br />¿Esta seguro de Eliminar la sesion  ${res.numeroSesion}/${rehabilitacion.cantidadProgramaciones} del paciente ${rehabilitacion.asegurado?.nombres} ${rehabilitacion.asegurado?.paterno} ${rehabilitacion.asegurado?.materno}? `;
    this.confirmationService.confirm({
      message: msj,
      header: 'Confirmar eliminación',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => {
        this.rehabilitacionService.deleteReservas([res.reservaId])
          .subscribe((resp: any) => {
            this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Se eliminó correctamente la reserva' });
            this.getData();
          });
      },
      rejectLabel: 'No',
      reject: () => { return; },
    });
  }

  reprogramarRehabilitacion(reha: any, res: any) {
    this.rehabilitacionService.getDetail({ reservaId: res.reservaId, rehabilitacionId: reha.id }).subscribe((resp: any) => {
      this.dataReprogramacion = resp;
      this.dataReprogramacion.centroMedico = this.data.centroMedico;
      this.dataReprogramacion.consultorio = this.data.consultorio;
      this.dataReprogramacion.reservaId = res.reservaId;
      this.dataReprogramacion.medico = this.data.medicoUsuario;
      this.openFormReprogramacion = true;
    });
  }

  handleCloseReprogramacion($event: boolean) {
    this.openFormReprogramacion = $event;
    if ($event) {
      // this.close();
      this.openFormReprogramacion = false;
      this.getData();
    }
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
}
