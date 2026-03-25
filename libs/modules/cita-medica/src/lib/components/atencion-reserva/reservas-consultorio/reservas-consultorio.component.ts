import { DatePipe } from '@angular/common';
import { Component, ElementRef, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AseguradosService, KardexService, RehabilitacionService, ReporteService, ReservasService } from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AdscripcionService } from '@pgr-cns/services/vigencia';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { ConfirmationService, MenuItem, MessageService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-reservas-consultorio',
  templateUrl: './reservas-consultorio.component.html',
  styleUrls: ['./reservas-consultorio.component.scss']
})
export class ReservasConsultorioComponent implements OnInit {
  @Input() consultorio: any;
  @Input() regional: any;
  @Input() centroMedico: any;
  @Input() fechaReserva: Date = new Date();
  @Output() activeReprogramacion = new EventEmitter<boolean>();

  loadingGrid = false;

  searchAsegurados = '';

  listaReservas: any = [];
  listaReservasCopy: any = [];
  reservaAseguradoSelected: any;
  mostrarEnlaces = false;
  menuTable: MenuItem[] = [];

  minDate: Date = new Date();
  dateDescription = this.pipe.transform(this.fechaReserva, 'EEEE d MMMM y');

  ConsultorioMedicos: any = [];
  consultorioMedicoSelected: any;

  openForm = false;
  estados = [{ value: 2, label: 'Validado' }, { value: 3, label: 'Atendido' }, { value: 4, label: 'No Atendido' }];
  estadosCopy = this.estados;
  estadoSelected = null;
  observacion = '';
  reservaSelected: any;
  isEdit = false;
  isReconsulta = false;
  openFormReconsulta = false;

  pdf: any;
  fullSideBar = false;
  fileBlob: any;

  imageToShow: any;
  img = false;
  asegurado: any;

  openFormReprogramacion = false;
  dataReprogramacion: any;
  dataReproPer: any
  dataReproReha: any;
  openFormReha = false;
  dataReha: any;

  openFormReproReha = false;

  constructor(
    private kardexService: KardexService,
    private messageService: MessageService,
    private reservasService: ReservasService,
    private pipe: DatePipe,
    private el: ElementRef,
    private adscripcionService: AdscripcionService,
    private confirmationService: ConfirmationService,
    private sanitizer: DomSanitizer,
    private aseguradosService: AseguradosService,
    private reporteService: ReporteService,
    private rehabilitacionService: RehabilitacionService
  ) { }

  ngOnInit(): void {
    //
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('consultorio' in changes) {
      if (this.consultorio?.consultorioId > 0) {
        if (this.consultorio.tipoConsultorioId == 6) {
          this.getReservasRehabilitacion();
        } else {
          this.getListaReservas();
        }
      }
    }
    if ('fechaReserva' in changes) {
      if (this.consultorio?.tipoConsultorioId == 6) {
        this.getReservasRehabilitacion();
      } else {
        this.getListaReservas();
      }
    }
  }

  async getListaReservas() {
    this.reservaAseguradoSelected = null;
    this.listaReservasCopy = this.listaReservas = await lastValueFrom(this.kardexService.getReservasByConsultorioMedico({
      consultorioId: this.consultorio?.consultorioId,
      medicoUsuarioId: this.consultorio?.medicoUsuarioId,
      fechaReserva: this.pipe.transform(this.fechaReserva, 'yyyy-MM-dd')
    }));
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
    const reservas = this.listaReservasCopy.filter((x: any) => x.estadoReservaId < 3);
    this.activeReprogramacion.emit(reservas.length > 0);
  }

  getReservasRehabilitacion() {
    this.listaReservasCopy = this.listaReservas =
      this.rehabilitacionService.getReservasMedicoDate({
        consultorioId: this.consultorio?.consultorioId,
        medicoUsuarioId: this.consultorio?.medicoUsuarioId,
        fechaReserva: this.pipe.transform(this.fechaReserva, 'yyyy-MM-dd')
      }).subscribe({
        next: async (res: any) => {
          this.listaReservasCopy = this.listaReservas = res;
        }
      });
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

  cambiarEstado(res: any) {
    this.reservaAseguradoSelected = this.reservaSelected = res;
    this.estadoSelected = null;
    this.observacion = res?.observaciones;
    this.openForm = true;
    this.isEdit = this.reservaAseguradoSelected?.estadoReservaId > 2;
  }

  saveData(res: any) {
    if (!this.estadoSelected) {
      this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'Seleccione un estado', });
      return;
    }
    const data = {
      id: this.reservaSelected?.id,
      estadoReservaId: this.estadoSelected,
      observaciones: this.observacion
    };
    this.reservasService.putEstadoObservacion(data).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: '¡Registro exitoso!', detail: 'Se edito correctamente', });
        res.estadoReservaId = this.estadoSelected;
        res.observaciones = this.observacion;
        // if (this.estadoSelected == 3)// para habilitar si se requiere imprimir justificativo
        //    {
        //   this.confirmationService.confirm({
        //     header: 'Información',
        //     message: `El paciente requiere la impresión de justificatión por atención médica?`,
        //     icon: 'pi pi-info-circle',
        //     acceptLabel: 'Si',
        //     accept: () => {
        //       this.generateCertificado(this.reservaSelected, true);
        //     },
        //     rejectLabel: 'No',
        //     reject: () => {
        //       this.close();
        //     },
        //   });
        // } else {
          this.close();
        // }
      },
      error: () => {
        this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'No se pudo editar el registro', });
      },
      complete: () => {
        this.getListaReservas();
        return;
      },
    });
  }

  close() {
    this.openForm = this.openFormReha = false;
    this.reservaSelected = this.reservaAseguradoSelected = this.dataReha = null;

  }

  async onRowSelect() {
    this.asegurado = null;
    this.imageToShow = null;
    this.img = false;
    this.estados = this.estadosCopy;
    this.reservaSelected = this.reservaAseguradoSelected;
    if (this.reservaAseguradoSelected?.estadoReservaId < 3) {
      this.estados = this.estadosCopy.filter(estado => estado.value !== this.reservaAseguradoSelected?.estadoReservaId);
    }
    this.estadoSelected = this.reservaAseguradoSelected?.estadoReservaId < 3 ? null : this.reservaAseguradoSelected?.estadoReservaId;
    this.observacion = this.reservaAseguradoSelected?.observaciones;
    this.openForm = true;
    this.isEdit = this.reservaAseguradoSelected?.estadoReservaId > 2;
    this.asegurado = await lastValueFrom(this.aseguradosService.getEstadoMora({ aseguradoId: this.reservaSelected.aseguradoId }));
    if (this.asegurado) {
      this.getImagenAsegurado();
    }
  }


  async getImagenAsegurado() {
    const img = await lastValueFrom(this.aseguradosService.getImagenAsegurado({ aseguradoId: this.asegurado?.aseguradoId }));

    if (img?.imagen.length && img?.imagen != "Sin Fotografia") {
      this.asegurado.imagen = img?.imagen;
      this.createImageFromBlob();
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

  onRowUnselect() {
    this.reservaSelected = this.reservaAseguradoSelected = this.imageToShow = null;
    this.img = false;
  }
  editEstado() {
    this.estados = this.estadosCopy.filter(estado => estado.value !== this.reservaSelected?.estadoReservaId);
    this.estadoSelected = null;
    this.isEdit = false;
  }

  reconsulta() {
    this.openFormReconsulta = true;
  }

  handleCloseFormReconsulta($event: boolean) {
    this.openFormReconsulta = $event;
    if ($event) {
      this.openFormReconsulta = false;
      this.close();
      this.getListaReservas();
    }
  }

  delete(res: any) {
    this.confirmationService.confirm({
      message: `¿Desea eliminar la ficha N° ${res.hora?.numero} del paciente ${res.asegurado?.nombres} ${res.asegurado?.paterno} ${res.asegurado?.materno} ? `,
      header: 'Confirmar Eliminación',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => {
        this.reservasService.delete(res.id).subscribe((response) => {
          this.close();
          this.getListaReservas();
          this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Se elimino la reserva ' });
          return response;
        });
      },
      rejectLabel: 'No',
      reject: () => { return; },
    });
  }

  reprogramar(reserva: any) {
    this.dataReprogramacion = {
      centroMedicoId: this.centroMedico.id,
      consultorioId: this.consultorio.consultorioId,
      medicoUsuarioId: this.consultorio?.medicoUsuarioId,
      fecha: this.fechaReserva,
      reserva: reserva,
      imagen: this.imageToShow,
      viewImg: this.img
    };
    this.openFormReprogramacion = true;
  }

  handleCloseReprogramacion($event: boolean) {
    this.openFormReprogramacion = $event;
    if ($event) {
      this.close();
      this.openFormReprogramacion = false;
      this.getListaReservas();
    }
  }

  async generateCertificado(data: any, generateMedico?: boolean) {
    const dataRepo = {
      asegurado: data.asegurado.nombres + ' ' + data.asegurado.paterno + ' ' + data.asegurado.materno,
      documentoIdentidad: data.asegurado.documentoIdentidad,
      fecha: this.pipe.transform(data.fechaReserva, 'dd/MM/yyyy'),
      horaAsignacion: this.pipe.transform(data.fechaCreacion, 'hh:mm a'),
      horaAtencion: this.pipe.transform(data.fechaHoraAtencion, 'hh:mm a'),
      centroMedico: this.centroMedico,
      medicoTratante: this.consultorio?.nombres,
    };
    const blob = await this.reporteService.generarJustificativoMedico(dataRepo, generateMedico);
    if (blob) {
      const blobUrl = URL.createObjectURL(blob);
      const printWindow: any = window.open(blobUrl, 'Print', 'height=800,width=1000');
      printWindow.print();

      setTimeout(() => {
        printWindow.close();
        URL.revokeObjectURL(blobUrl);
      }, 20000);
    }
  }

  async detailReserva(data: any) {
    this.asegurado = null;
    this.imageToShow = null;
    this.img = false;
    this.estados = this.estadosCopy;
    if (data?.estadoReservaId < 3) {
      this.estados = this.estadosCopy.filter(estado => estado.value !== data?.estadoReservaId);
    }
    this.estadoSelected = data?.estadoReservaId < 3 ? null : data?.estadoReservaId;
    this.isEdit = data?.estadoReservaId > 2;
    this.openFormReha = true;
    this.dataReha = data;
    this.asegurado = await lastValueFrom(this.aseguradosService.getEstadoMora({ aseguradoId: this.dataReha?.aseguradoId }));
    if (this.asegurado) {
      this.dataReha.codigo = `${this.asegurado.matriculaTitular}-${this.asegurado.codigo}`;
      this.getImagenAsegurado();
    }
  }

  reprogramarRehabilitacion(res: any) {
    this.rehabilitacionService.getDetail({ reservaId: res.reservaId, rehabilitacionId: res.rehabilitacionId }).subscribe((resp: any) => {
      this.dataReproReha = resp;
      this.dataReproReha.centroMedico = this.centroMedico.descripcion;
      this.dataReproReha.consultorio = this.consultorio.descripcion;
      this.dataReproReha.reservaId = res.reservaId;
      this.dataReproReha.medico = this.consultorio.medico;
      this.openFormReproReha = true;
    });
  }

  handleCloseDetalleRehabilitacion($event: boolean) {
    this.openFormReproReha = $event;
    if ($event) {
      this.openFormReproReha = false;
      this.getReservasRehabilitacion();
    }
  }

  saveDataRehabilitacion(res: any) {
    if (!this.estadoSelected) {
      this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'Seleccione un estado', });
      return;
    }
    const data = {
      id: this.dataReha?.reservaId,
      estadoReservaId: this.estadoSelected,
      observaciones: this.observacion
    };
    this.reservasService.putEstadoObservacion(data).subscribe({
      next: () => {
        this.close();
        this.messageService.add({ severity: 'success', summary: '¡Registro exitoso!', detail: 'Se edito correctamente', });
        res.estadoReservaId = this.estadoSelected;
        res.observaciones = this.observacion;
      },
      error: () => {
        this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'No se pudo editar el registro', });
      },
      complete: () => {
        this.getReservasRehabilitacion();
        return;
      },
    });
  }
}
