import { filter } from 'rxjs/operators';
import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ConsultorioHorarioService, ConsultorioPlataformaHorarioService, HorarioService, PersonalService, ReservasService } from '@pgr-cns/services/cita-medica';
import { ConfirmationService, MenuItem, MessageService } from 'primeng/api';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-migracion-reservas-form',
  templateUrl: './migracion-reservas-form.component.html',
  styleUrls: ['./migracion-reservas-form.component.scss']
})
export class MigracionReservasFormComponent implements OnInit, OnChanges {
  @Input() consultorioId: number = 0;
  @Input() consultorioHorarioId: number = 0;
  @Input() toggle: boolean = false;
  @Output() onClosed = new EventEmitter();

  data: any;
  items: any[] = [];
  total = 0;
  rows = 6;

  menuTable: MenuItem[] = [];
  search: string = '';
  selectedItem: any;
  showForm: boolean = false;
  blockGrid = false;
  loadingGrid = false;

  consultorioDisponible: any;
  personaImagen: any;
  imageToShow: any;
  isImageLoading!: boolean;
  asignacionMedicoId: number = 0;
  dataForm: FormGroup = this.fb.group({});
  title: string = 'Importación de Progresiones';
  user: any;
  asegurado: any;
  consultorio: any;
  isFechaFin: boolean = false;

  consultorioHorarios: any = [];
  personas: any = [];
  diasAtencion: any = [
    { descripcion: 'Lunes', value: 1 },
    { descripcion: 'Martes', value: 2 },
    { descripcion: 'Miercoles', value: 3 },
    { descripcion: 'Jueves', value: 4 },
    { descripcion: 'Viernes', value: 5 },
    { descripcion: 'Sabado', value: 6 },
    { descripcion: 'Domingo', value: 7 },
  ];

  minDate: Date = new Date();
  minDateFin: Date = this.minDate;
  motivoMigracion: any;
  fechaInicioMigracion: Date = new Date();
  fechaFinMigracion: Date = new Date();
  consultorioDestino: any;
  fechaHoy: any;

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private horarioService: HorarioService,
    private consultorioHorarioService: ConsultorioHorarioService,
    private plataformaHorarioService: ConsultorioPlataformaHorarioService,
    private reservasService: ReservasService,
    private datePipe: DatePipe,
    private confirmationService: ConfirmationService,

  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        this.buildForm();
        this.getData(1, 6);

      }
    }
  }

  ngOnInit(): void {
    this.buildForm();
  }

  buildForm() {
    this.dataForm = this.fb.group({
      fechaInicioMigracion: [null, Validators.required],
      isFechaFin: [false],
      fechaFinMigracion: [null],
      motivoMigracion: [null, Validators.required],
    });

    this.items = [];
    this.total = 0;
    this.rows = 6;
    this.selectedItem = null;
  }

  async saveData() {
    const fechaInicioMigracion = this.datePipe.transform(this.fechaInicioMigracion, 'yyyy-MM-dd');
    const fechaFinMigracion = (this.isFechaFin) ? this.datePipe.transform(this.fechaFinMigracion, 'yyyy-MM-dd') : null;
    this.consultorioDestino = await lastValueFrom(this.consultorioHorarioService.getById(this.consultorioHorarioId));
    const data = {
      ConsultorioHorarioId: this.selectedItem?.id,
      FechaReservaInicio: fechaInicioMigracion,
      FechaReservaFin: fechaFinMigracion
      //EstadoReservaId: 2
    };
    //const programaciones = await lastValueFrom (this.reservasService.getByConsultorioHorario(data));
    const programaciones = await lastValueFrom (this.reservasService.getByRangoFechas(data));
    let mensaje = 'No hay ninguna programacion para migrar en la fecha seleccionada';
    if(this.isFechaFin)
      mensaje = `No hay ninguna programacion para migrar en el rango de fechas seleccionado`;
    if (programaciones.length == 0) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Error',
        detail: mensaje,
      });
      return;
    }
    let mensajeConfirmacion =  `Se migrarán <b>${programaciones.length} programacion(es)</b> programacion(es) desde <b>${fechaInicioMigracion}</b>
      del Dr. <b>${this.selectedItem?.medicoUsuario.nombres}</b> al Dr. <b>${this.consultorioDestino?.medicoUsuario.nombres}</b>. ¿Desea continuar?`;
    if(this.isFechaFin)
      mensajeConfirmacion =  `Se migrarán <b>${programaciones.length} programacion(es)</b> desde <b>${fechaInicioMigracion}</b> hasta el <b>${fechaFinMigracion}</b>
        del Dr. <b>${this.selectedItem?.medicoUsuario.nombres}</b> al Dr. <b>${this.consultorioDestino?.medicoUsuario.nombres}</b>. ¿Desea continuar?`;
    this.confirmationService.confirm({
      message: mensajeConfirmacion,
      header: 'ALERTA DE MIGRACIÓN',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => {
        this.confirmMigracion();
      },
      rejectLabel: 'No',
      reject: () => {
        this.dataForm.enable();
        return;
      },
    });
  }
  async confirmMigracion(){
    let horarioNuevo: any = await lastValueFrom(this.horarioService.getById(this.consultorioDestino?.horarioId));
    let horarioAnterior: any = await lastValueFrom(this.horarioService.getById(this.selectedItem?.horarioId));
    if (horarioNuevo.numeroFichas >= horarioAnterior.numeroFichas) {
      this.saveMigration();
    } else {
      this.messageService.add({
        severity: 'warn',
        summary: 'Error',
        detail: 'El numero de fichas del nuevo horario debe ser mayor o igual al numero de fichas del horario a importar',
      });
    }
  }
  async saveMigration() {
    let data = {
      idAnterior: this.selectedItem?.id,
      idNuevoHorario: this.consultorioHorarioId,
      fechaInicio: this.datePipe.transform(this.fechaInicioMigracion, 'yyyy-MM-dd'),
      fechaFin: (this.isFechaFin) ? this.datePipe.transform(this.fechaFinMigracion, 'yyyy-MM-dd') : null,
      motivo: this.motivoMigracion
    };
    this.reservasService.postMigration(data).subscribe({
      next: () => {
        this.close(true);
        this.messageService.add({
          severity: 'success',
          summary: '¡Registro exitoso!',
          detail: 'Se guardo correctamente',
        });

      },
      error: () => {
        this.dataForm.enable();
        this.messageService.add({
          severity: 'warn',
          summary: 'Error',
          detail: 'No se pudo guardar el registro',
        });
      },
      complete: () => {
        this.dataForm.enable();
      },
    });
  }

  close(type: boolean) {
    this.fechaFinMigracion = new Date();
    this.fechaInicioMigracion = new Date();
    this.motivoMigracion = null;
    this.isFechaFin = false;
    this.toggle = false;
    this.buildForm();
    this.onClosed.emit(type);
  }

  getData(page: number, take: number) {
    let filter = {
      consultorioId: this.consultorioId,
      id: this.consultorioHorarioId,
      search: this.search,
      pageNumber: page,
      pageSize: take,
    };
    this.loadingGrid = true;
    this.consultorioHorarioService
      .getFormImport(filter)
      .subscribe((response) => {
        this.data = response;
        this.items = this.data.items;
        this.total = this.data.total;
        this.loadingGrid = false;
        this.fechaHoy = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
      });
  }


  onRowSelect(event: any) {
    this.dataForm = event.data;
  }

  onRowUnselect() {
  }

  getDiasAtencion(dias: any) {
    let diasAt = dias.map((x: any) => {
      let dia = this.diasAtencion.find((y: any) => y.value == x);
      return dia.descripcion;
    });
    return diasAt;
  }

  paginate($event: any) {
    this.getData($event.page + 1, 6);
  }
}
