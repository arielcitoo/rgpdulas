import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, } from '@angular/core';
import { KardexService, PrestamoDetalleService } from '@pgr-cns/services/cita-medica';
import { ConfirmationService, MessageService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-busqueda',
  templateUrl: './busqueda.component.html',
  styleUrls: ['./busqueda.component.scss']
})
export class BusquedaComponent implements OnInit, OnChanges {
  @Input() toggle: boolean = false;
  @Input() data: any;
  @Input() params: any;
  @Output() onClosed = new EventEmitter();

  maxDate: Date = new Date();
  usuarios: any = [];
  consultorios: any = [];
  destinoInexistente: boolean = false;
  user: any;

  title: string = 'Buscar';

  loadingGrid = false;
  search: string = '';
  listaAsegurados: any = [];

  openFormPrestamo: boolean = false;
  dataPrestamo: any;
  paramsPrestamo: any;

  searchCI: string = '';
  searchMatricula: string = '';
  searchDatos: string = '';
  tipoBusqueda: number = 2;

  constructor(
    private messageService: MessageService,
    private prestamoDetalleService: PrestamoDetalleService,
    private kardexService: KardexService,
    private confirmationService: ConfirmationService,
  ) { }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        this.title = 'Buscar';
        this.listaAsegurados = [];
        this.searchCI = this.searchMatricula = this.searchDatos = this.search = '';
        this.tipoBusqueda = 2;
      }
    }
    if ('params' in changes) {
      if (this.params) {
        if (this.params?.centroMedicoId > 0) {
        }
      }
    }
  }

  close(type: boolean) {
    this.toggle = false;
    this.onClosed.emit(type);
  }

  filterReservas() {
    this.getAsegurados();
  }


  buscarCarnet() {
    this.search = this.searchCI;
    this.tipoBusqueda = 1;
    this.getAsegurados();
  }

  buscarMatricula() {
    this.search = this.searchMatricula;
    this.tipoBusqueda = 2;
    this.getAsegurados();
  }

  buscarDatos() {
    this.search = this.searchDatos;
    this.tipoBusqueda = 3;
    this.getAsegurados();
  }

  async getAsegurados() {
    let filter = {
      search: this.search,
      tipoBusqueda: this.tipoBusqueda,
      estadoAsegurado: 0,
      ubicacionRegionalId: 0,
    };
    this.listaAsegurados = await lastValueFrom(this.kardexService.getAsegurados(filter));
  }

  entregar(item: any) {
    this.paramsPrestamo = {
      asegurado: item,
      tipoPrestamo: 2,
      centroMedicoId: this.params.centroMedicoId,
      consultorioId: this.params.consultorioId,
      medicoUsuarioId: this.params?.medicoUsuarioId,
    };
    this.openFormPrestamo = true;
  }

  recepcionar(aseg: any) {
    let asegDesc = `${aseg?.nombres} ${aseg?.paterno} ${aseg?.materno}`;
    this.confirmationService.confirm({
      message: `¿Desea confirmar la devolución del Archivo del asegurado ${asegDesc} ? `,
      header: 'Confirmación devolución',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => {
        this.updateEstadoPrestamo(aseg);
      },
      rejectLabel: 'No',
      reject: () => { },
    });
  }

  updateEstadoPrestamo(aseg: any) {
    let data = {
      prestamoDetalleId: 0,
      aseguradoId: aseg.aseguradoId,
    };
    this.prestamoDetalleService.putDevolucion(data).subscribe({
      next: (x: any) => {
        this.messageService.add({
          severity: 'success',
          summary: '¡Confirmación exitoso!',
          detail: 'Se confirmo correctamente',
        });
        this.getAsegurados();
      },
      error: () => {
        this.messageService.add({
          severity: 'warn',
          summary: 'Error',
          detail: 'No se pudo confirmar la reserva',
        });
      },
      complete: () => {
      },
    });
  }


  handleCloseFormPrestamo($event: boolean) {
    this.openFormPrestamo = $event;
    if ($event) {
      this.openFormPrestamo = false;
      this.getAsegurados();
    }
  }
}
