import { DatePipe } from '@angular/common';
import { Component, ElementRef, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { ReporteService, ReservasService } from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { ConsultorioService } from '@pgr-cns/services/vigencia';
import { ConfirmationService, MessageService } from 'primeng/api';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-busqueda-reservas',
  templateUrl: './busqueda-reservas.component.html',
  styleUrls: ['./busqueda-reservas.component.scss']
})
export class BusquedaReservasComponent implements OnInit {
  @Input() toggle = false;
  @Input() centroMedicoId = 0;
  @Output() onClosed = new EventEmitter();

  title = 'Programaciones';
  data: any;
  listReservas: any[] = [];
  search = '';
  selectedItem: any;
  loadingGrid = false;
  allConsultorios: any = [];
  date: Date[] = [];
  dateIni: Date = new Date();
  dateFin: Date = new Date();
  mostrarAlerta = false;

  openFormReprogramacion = false;
  dataReprogramacion: any;

  imageToShow: any;
  img = false;

  constructor(
    private reservasService: ReservasService,
    private consultorioService: ConsultorioService,
    private el: ElementRef,
    private pipe: DatePipe,
    private reporteService: ReporteService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,

  ) {
  }

  ngOnInit(): void {
    this.getDataDropdowns();
    this.listReservas = [];
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        this.listReservas = [];
        this.search = '';
        this.mostrarAlerta = false;;

        setTimeout(() => {
          const elemenForm = this.el.nativeElement.querySelectorAll(`.txtSearch`);
          if (elemenForm.length > 0) {
            elemenForm[0].focus();
          }
        }, 500);
      }
    }
  }

  getDataDropdowns() {
    forkJoin([
      this.consultorioService.getAllConsultorios({}),
    ]).subscribe((allResult: any) => {
      this.allConsultorios = allResult[0];
    });
  }

  async getData() {
    this.listReservas = [];
    this.mostrarAlerta = true;
    if (this.search != '') {
      this.listReservas = await lastValueFrom(this.reservasService.getListReservasByCentroMedico(
        { centroMedicoId: this.centroMedicoId, search: this.search }));
      if (this.listReservas.length > 0) {
        this.listReservas = this.listReservas.map((x: any) => {
          x.consultorio = this.getConsultorioDescripcion(x.consultorioHorario?.consultorioId)?.descripcion;;
          return x;
        });
      }
    }
  }

  close(type: boolean) {
    this.toggle = false;
    this.listReservas = [];
    this.onClosed.emit(type);
  }


  getConsultorioDescripcion(id: number) {
    const cons = this.allConsultorios.find((x: any) => x.id == id);
    return cons;
  }


  verificarEliminacion(res: any) {
    if (res) {
      // if (res?.tipoReserva != 3) {
      const fechaActual = this.pipe.transform(new Date(), 'yyyy-MM-dd');
      const fecha = this.pipe.transform(Date.parse(res.fechaReserva), 'yyyy-MM-dd');
      return (res.estadoReservaId != 3 && new Date(Date.parse(`${fecha}`)) >= new Date(Date.parse(`${fechaActual}`)));
      // }
      // if (res?.tipoReserva == 3) {
      //   const centro = this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected);
      //   const fechaActual = this.pipe.transform(new Date(), 'yyyy-MM-dd');
      //   const fecha = this.pipe.transform(Date.parse(res.fechaReserva), 'yyyy-MM-dd');
      //   return (centro.eliminacionReservas && res.estadoReservaId != 3 && new Date(Date.parse(`${fecha}`)) >= new Date(Date.parse(`${fechaActual}`)));
      // }
    }
    return false;
  }

  async print(data: any) {
    const res = await lastValueFrom(this.reservasService.getById(data.id));
    if (res) {
      if (data?.noAseguradoId > 0) {
        this.reporteService.printNoAsegurado(data);
      } else {
        this.reporteService.print(data);
      }
    }
    else {
      this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'No se pudo imprimir la ficha, verifique los datos y vuelva a intentar' });
    }
  }

  delete(data: any) {
    let paciente = '';
    if (data?.noAseguradoId > 0) {
      paciente = `¿Esta seguro de Eliminar la ficha N° ${data.hora?.numero} del paciente ${data.noAsegurado?.nombres} ${data.noAsegurado?.paterno} ${data.noAsegurado?.materno}? `;
    } else {
      paciente = `¿Esta seguro de Eliminar la ficha N° ${data.hora?.numero} del paciente ${data.asegurado?.nombres} ${data.asegurado?.paterno} ${data.asegurado?.materno}? `;
    }
    this.confirmationService.confirm({
      message: paciente,
      header: data.tipoReserva == 3 ? 'Confirmar eliminación - RECONSULTA' : 'Confirmar eliminación',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => {
        this.reservasService.delete(data.id).subscribe((response) => {
          this.getData();
          this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Se eliminó correctamente la reserva' });
          return response;
        });
      },
      rejectLabel: 'No',
      reject: () => { return; },
    });
  }

  reprogramar(reserva: any) {
    this.dataReprogramacion = {
      centroMedicoId: this.centroMedicoId,
      consultorioId: null,
      medicoUsuarioId: null,
      // fecha: this.fechaReserva,
      reserva: reserva,
      imagen: this.imageToShow,
      viewImg: this.img
    };
    this.openFormReprogramacion = true;
  }

  handleCloseReprogramacion($event: boolean) {
    this.openFormReprogramacion = $event;
    if ($event) {
      // this.close();
      this.openFormReprogramacion = false;
      this.getData();
    }
  }
}
