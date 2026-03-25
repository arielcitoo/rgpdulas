import { DatePipe } from '@angular/common';
import { Component, ElementRef, Input, OnInit, SimpleChanges } from '@angular/core';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { KardexService, PrestamoDetalleService } from '@pgr-cns/services/cita-medica';
import { AdscripcionService } from '@pgr-cns/services/vigencia';
import { ConfirmationService, MenuItem, MessageService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-lista-reservas',
  templateUrl: './lista-reservas.component.html',
  styleUrls: ['./lista-reservas.component.scss']
})
export class ListaReservasComponent implements OnInit {
  @Input() consultorio: any;
  @Input() fechaReserva: Date = new Date();

  loadingGrid = false;

  searchAsegurados = '';

  listaReservas: any = [];
  listaReservasCopy: any = [];
  reservaAseguradoSelected: any;
  mostrarEnlaces = false;
  menuTable: MenuItem[] = [];

  minDate: Date = new Date();
  dateDescription = this.pipe.transform(this.fechaReserva, 'EEEE d MMMM y');

  ///////////para prestamos
  openFormPrestamo = false;
  dataPrestamo: any;
  paramsPrestamo: any;
  openFormPrestamoGroup = false;

  //////////para devolucion
  openFormDevolucionGroup = false;
  dataDevolucion: any;
  paramsDevolucion: any;
  //////////Busqueda
  openFormBusqueda = false;
  paramsBusqueda: any;

  constructor(
    private kardexService: KardexService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
    private prestamoDetalleService: PrestamoDetalleService,
    private pipe: DatePipe,
    private el: ElementRef,
    private adscripcionService: AdscripcionService,
  ) { }

  ngOnInit(): void {
    this.menuTable = [
      {
        label: 'Entregar',
        icon: 'pi pi-fw pi-angle-double-up',
        styleClass: 'commonButtons',
        command: () => {
          this.paramsPrestamo = {
            reserva: null,
            tipoPrestamo: 1,
            centroMedicoId: this.consultorio.centroMedicoId,
            consultorioId: this.consultorio.consultorioId,
            medicoUsuarioId: this.consultorio?.medicoUsuarioId,
            fechaReserva: this.pipe.transform(this.fechaReserva, 'yyyy-MM-dd')
          };
          this.openFormPrestamoGroup = true;
        },
      },
      {
        label: 'Devolver',
        icon: 'pi pi-fw pi-angle-double-down',
        styleClass: 'commonButtons',
        command: () => {
          this.paramsDevolucion = {
            centroMedicoId: this.consultorio.centroMedicoId,
            consultorioId: this.consultorio.consultorioId,
            medicoUsuarioId: this.consultorio?.medicoUsuarioId,
            fechaReserva: this.pipe.transform(this.fechaReserva, 'yyyy-MM-dd')
          };
          this.openFormDevolucionGroup = true;
        },
      },
      {
        label: 'Buscar',
        icon: 'pi pi-fw pi-search',
        styleClass: 'commonButtons',
        command: () => {
          this.paramsBusqueda = {
            centroMedicoId: this.consultorio.centroMedicoId,
            consultorioId: this.consultorio.consultorioId,
            medicoUsuarioId: this.consultorio?.medicoUsuarioId,
            fechaReserva: this.pipe.transform(this.fechaReserva, 'yyyy-MM-dd')
          };
          this.openFormBusqueda = true;
        },
      }
    ];
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('consultorio' in changes) {
      if (this.consultorio?.consultorioId > 0) {
        this.getListaReservas();
      }
    }
    if ('fechaReserva' in changes) {
      if (this.consultorio?.consultorioId > 0) {
        this.getListaReservas();
      }
    }
  }

  async getListaReservas() {
    this.reservaAseguradoSelected = null;
    this.listaReservasCopy = this.listaReservas = await lastValueFrom(this.kardexService.getReservasByConsultorio({
      consultorioId: this.consultorio?.consultorioId,
      medicoUsuarioId: this.consultorio?.medicoUsuarioId,
      fechaReserva: this.pipe.transform(this.fechaReserva, 'yyyy-MM-dd')
    }
    ));
    if (this.listaReservasCopy.length > 0) {
      const idsGrupo = this.listaReservasCopy.map((x: any) => { return x.grupoFamiliarId });
      const listAdscripcion = await lastValueFrom(this.adscripcionService.getByIdsGrupo({ grupoIds: idsGrupo }));
      if (listAdscripcion.length > 0) {
        this.listaReservasCopy = this.listaReservas = this.listaReservasCopy.map((x: any) => {
          x.adscripcion = listAdscripcion.find((y: any) => y.grupoFamiliarId == x.grupoFamiliarId);
          return x;
        });
      }
    }
  }

  selectDate() {
    this.dateDescription = this.pipe.transform(this.fechaReserva, 'EEEE d MMMM y');
    this.getListaReservas();
  }

  addDay(cant: number) {
    if (cant == 0) {
      this.fechaReserva = new Date();
    } else {
      this.fechaReserva = new Date(this.fechaReserva.setDate(this.fechaReserva.getDate() + cant));
    }
    this.getListaReservas();
    this.dateDescription = this.pipe.transform(this.fechaReserva, 'EEEE d MMMM y');
    const elemenForm = this.el.nativeElement.querySelector(`#inputFechaReserva`);
    elemenForm.value = (this.pipe.transform(this.fechaReserva, 'dd-MM-yyyy'));
  }



  filterReservas() {
    this.reservaAseguradoSelected = null;
    if (this.searchAsegurados != '') {
      const horas = this.listaReservasCopy.filter((x: any) =>
        `${x.asegurado?.nombres} ${x.asegurado?.paterno} ${x.asegurado?.materno}`.includes(this.searchAsegurados.toUpperCase())
        || `${x.datosAsegurado.matriculaTitular}`.includes(this.searchAsegurados.toUpperCase())
        || `${x.asegurado.documentoIdentidad}`.includes(this.searchAsegurados.toUpperCase())
      );
      this.listaReservas = horas;
    }
    else {
      this.listaReservas = this.listaReservasCopy;
    }
  }

  entregar(item: any) {
    this.paramsPrestamo = {
      reserva: item,
      tipoPrestamo: 1,
      centroMedicoId: this.consultorio.centroMedicoId,
      consultorioId: this.consultorio.consultorioId,
      medicoUsuarioId: this.consultorio?.medicoUsuarioId,
    };
    this.openFormPrestamo = true;
  }

  recepcionar(res: any) {
    let asegDesc = '';
    if (res?.noAseguradoId > 0) {
      asegDesc = `${res.noAsegurado?.nombres} ${res.noAsegurado?.paterno} ${res.noAsegurado?.materno}`;
    }
    else {
      asegDesc = `${res.asegurado?.nombres} ${res.asegurado?.paterno} ${res.asegurado?.materno}`;
    }
    this.confirmationService.confirm({
      message: `¿Desea confirmar la devolución del Archivo del asegurado ${asegDesc} ? `,
      header: 'Confirmación devolución',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => {
        this.updateEstadoPrestamo(res);
      },
      rejectLabel: 'No',
      reject: () => { return; },
    });
  }

  updateEstadoPrestamo(res: any) {
    const data = {
      prestamoDetalleId: res.prestamoDetalleId,
      aseguradoId: 0,
    };
    this.prestamoDetalleService.putDevolucion(data).subscribe({
      next: (x: any) => {
        this.messageService.add({
          severity: 'success',
          summary: '¡Confirmación exitoso!',
          detail: 'Se confirmo correctamente',
        });
        this.getListaReservas();
      },
      error: () => {
        this.messageService.add({
          severity: 'warn',
          summary: 'Error',
          detail: 'No se pudo confirmar la reserva',
        });
      },
      complete: () => {
        return;
      },
    });
  }

  handleCloseFormPrestamo($event: boolean) {
    this.openFormPrestamo = $event;
    if ($event) {
      this.openFormPrestamo = false;
      this.getListaReservas();
    }
  }

  handleCloseFormPrestamoGroup($event: boolean) {
    this.openFormPrestamoGroup = $event;
    if ($event) {
      this.openFormPrestamoGroup = false;
      this.getListaReservas();
    }
  }

  handleCloseFormDevolucionGroup($event: boolean) {
    this.openFormDevolucionGroup = $event;
    if ($event) {
      this.openFormDevolucionGroup = false;
      this.getListaReservas();
    }
  }

  handleCloseFormBusqueda($event: boolean) {
    this.openFormBusqueda = $event;
    this.getListaReservas();
  }

  getDetalleConsultorio(item: any) {
    let detalle = '';
    if (item?.adscripcion) {
      if (item?.adscripcion.centroMedicoId == this.consultorio.centroMedicoId) {
        detalle = item.adscripcion?.consultorio?.descripcion;
      }
      else {
        detalle = item.adscripcion?.centroMedico?.descripcion;
      }
    }
    return detalle;
  }
}
