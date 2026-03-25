import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, } from '@angular/core';
import { KardexService, PrestamoDetalleService } from '@pgr-cns/services/cita-medica';
import { MessageService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-devolver-group-form',
  templateUrl: './devolver-group-form.component.html',
  styleUrls: ['./devolver-group-form.component.scss']
})
export class DevolverGroupFormComponent implements OnInit, OnChanges {
  @Input() toggle: boolean = false;
  @Input() data: any;
  @Input() params: any;
  @Output() onClosed = new EventEmitter();

  maxDate: Date = new Date();
  usuarios: any = [];
  consultorios: any = [];
  destinoInexistente: boolean = false;
  user: any;

  title: string = 'Nuevo Prestamo';

  loadingGrid = false;
  search: string = '';
  listaReservas: any = [];

  selectedItems: any[] = [];

  constructor(
    private messageService: MessageService,
    private prestamoDetalleService: PrestamoDetalleService,
    private kardexService: KardexService,
    private pipe: DatePipe,
  ) { }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        this.selectedItems = [];
        this.title = 'Ingresar Archivos';
        this.getListaReservas(false);
      }
    }
    if ('params' in changes) {
      if (this.params) {
        if (this.params?.centroMedicoId > 0) {
        }
      }
    }
  }

  saveData() {
    if (this.selectedItems.length == 0) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Alerta',
        detail: 'Seleccione almenos un registro',
      });
      return;
    }
    this.saveDevolucion();
  }

  async saveDevolucion() {
    let resAsegs: any = [];
    resAsegs = this.selectedItems.map((x: any) => {
      return x.aseguradoId;
    });
    let data = { aseguradoIds: resAsegs };
    this.prestamoDetalleService.putDevolucionAsegurados(data).subscribe({
      next: () => {
        this.close(true);
        this.messageService.add({
          severity: 'success',
          summary: '¡Registro exitoso!',
          detail: 'Se guardo correctamente',
        });
      },
      error: () => {
        this.messageService.add({
          severity: 'warn',
          summary: 'Error',
          detail: 'No se pudo guardar el registro',
        });
      },
      complete: () => {
      },
    });

  }

  close(type: boolean) {
    this.toggle = false;
    this.onClosed.emit(type);
  }

  filterReservas() {
    this.search != '' ? this.getListaReservas(true) : this.getListaReservas(false);
  }

  async getListaReservas(filter: boolean) {
    this.listaReservas = await lastValueFrom(this.kardexService.getReservasByConsultorio({
      consultorioId: this.params?.consultorioId,
      medicoUsuarioId: this.params?.medicoUsuarioId,
      fechaReserva: this.pipe.transform(this.params.fechaReserva, 'yyyy-MM-dd')
    }));
    this.listaReservas = this.listaReservas.filter((x: any) => x.prestamoDetalleId > 0);
    if (filter) {
      this.listaReservas = this.listaReservas.filter((x: any) =>
        `${x.asegurado?.nombres} ${x.asegurado?.paterno} ${x.asegurado?.materno}`.includes(this.search.toUpperCase()) ||
        `${x.datosAsegurado.matriculaTitular}`.includes(this.search.toUpperCase()) ||
        `${x.asegurado.documentoIdentidad}`.includes(this.search.toUpperCase())
      );
    }
  }

}
