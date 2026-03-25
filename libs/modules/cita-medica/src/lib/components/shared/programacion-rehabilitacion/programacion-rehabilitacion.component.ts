import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AseguradosService, ConsultorioHorarioService, HorasService, InhabilitacionService, RehabilitacionService, ReporteService, ReservasService } from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { VigenciaService } from '@pgr-cns/services/vigencia';
import { userInfo } from 'node:os';
import { ConfirmationService, MessageService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';
@Component({
  selector: 'app-programacion-rehabilitacion',
  templateUrl: './programacion-rehabilitacion.component.html',
  styleUrls: ['./programacion-rehabilitacion.component.scss']
})
export class ProgramacionRehabilitacionComponent implements OnInit {
  @Input() toggle = false;
  @Input() data: any;
  openFormVerify = false;
  @Output() onClosed = new EventEmitter();
  title = 'Nueva Programación Rehabilitación';
  dataForm: FormGroup = this.fb.group({});
  consultorioHorarios: any = [];
  horas: any = [];
  searchAsegurados = '';
  loadingGrid = false;

  reserva: any;
  imageToShow: any;
  img = false;

  aseguradoAsignado = false;
  aseguradoSelected: any;

  horarios: any;
  diasSemana: string[] = ['DOM', 'LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB'];
  horarioSelected: any;

  verifiedVigencia = false;
  fechaReserva: Date = new Date();
  fechaLunesSemana: Date = this.getMonday(new Date());
  diasSemanaPanel: string[] = ['LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB', 'DOM'];
  semanaActual: { nombre: string, fecha: number }[] = [];

  fichasSeleccionadas: any[] = [];
  openPreview = false;
  dataPreview: any;

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private pipe: DatePipe,
    private consultorioHorarioService: ConsultorioHorarioService,
    private horasService: HorasService,
    private rehabilitacionService: RehabilitacionService,
    private vigenciaService: VigenciaService,
    private aseguradosService: AseguradosService,
    private sanitizer: DomSanitizer,
    private confirmationService: ConfirmationService,
    private reporteService: ReporteService
  ) {
    this.buildForm();
  }
  ngOnInit(): void {
    this.generarSemanaActual();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle && this.data) {
        this.buildForm();
        this.getConsultorioHorarios();
      }
    }
    if ('data' in changes) {
      if (this.toggle && this.data) {
        if (this.data.reserva) {
          this.reserva = this.data.reserva;
          this.f.idsReservas.setValue([this.data.reserva.id]);
        }
      }
    }
  }

  buildForm() {
    this.dataForm = this.fb.group({
      fecha: [new Date()],
      cantidadProgramacion: [0, [Validators.required, Validators.min(1)]],
      numeroInicioSesion: [1, [Validators.required, Validators.min(1)]],
      isNuevo: [false]
    });
    this.horas = [];
    this.fichasSeleccionadas = [];
    this.fechaReserva = new Date();
    this.selectDate();
    this.generarSemanaActual();
  }

  async getConsultorioHorarios() {
    const data = {
      consultorioId: this.data.consultorioId,
      medicoUsuarioId: this.data.medicoUsuarioId,
      fecha: this.pipe.transform(this.dataForm.controls['fecha'].value, 'yyyy-MM-dd')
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
    console.log(this.horas);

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
          d.selected = d.cantidadAtenciones > d.fichasAsignadas ? d.selected : false;
          if (!d.selected) {
            this.fichasSeleccionadas = this.fichasSeleccionadas.filter(x => {
              return !(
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

  onChangeConsultorioHorario() {
    this.horarioSelected = this.consultorioHorarios.find((x: any) => x.id == this.f.consultorioHorarioId.value);
    this.horas = [];
    this.f.idsHoras.setValue(null);
    this.getConsultorioHorarios();
  }

  saveData() {
    if (this.fichasSeleccionadas.length == 0) {
      this.messageService.add({ severity: 'warn', summary: 'Validación', detail: 'Debe seleccionar al menos una ficha de rehabilitación.' });
      return;
    }
    if (this.f.cantidadProgramacion.value - this.f.numeroInicioSesion.value + 1 != this.fichasSeleccionadas.length) {
      this.messageService.add({ severity: 'warn', summary: 'Validación', detail: 'La cantidad de fichas seleccionadas no coincide con el número de sesiones programadas.' });
      return;
    }
    if (!this.dataForm.valid) {
      this.dataForm.markAllAsTouched();
      return;
    }
    let fichas = this.fichasSeleccionadas || [];
    fichas = fichas.slice().sort((a: any, b: any) => {
      const fechaA = new Date(a.fechaReserva).getTime();
      const fechaB = new Date(b.fechaReserva).getTime();
      if (fechaA !== fechaB) {
        return fechaA - fechaB;
      }
      if (a.inicio !== undefined && b.inicio !== undefined) {
        return a.inicio - b.inicio;
      }
      return 0;
    });
    const dataProgramacion = {
      paciente: `${this.aseguradoSelected?.nombres} ${this.aseguradoSelected?.paterno} ${this.aseguradoSelected?.materno}`,
      cantidadProgramacion: this.f.cantidadProgramacion.value,
      fichas: fichas,
      numeroInicioSesion: this.f.numeroInicioSesion.value
    };

    this.dataForm.disable();
    if (this.verifiedVigencia) {
      this.dataPreview = dataProgramacion;
      this.openPreview = true;
    }
    else {
      this.confirmationService.confirm({
        message: '<br>No se valido la vigencia del asegurado, la reserva se guardara con un estado de reserva. <br>¿Desea continuar?',
        header: 'Información',
        icon: 'pi pi-info-circle',
        acceptLabel: 'Si',
        accept: () => {
          this.dataPreview = dataProgramacion;
          this.openPreview = true;
        },
        rejectLabel: 'No',
        reject: () => {
          this.dataForm.enable();
        },
      });
    }
  }

  async saveProgramacionRehabilitacion() {
    const data = {
      centroMedicoId: this.data.centroMedicoId,
      consultorioId: this.data.consultorioId,
      medicoUsuarioId: this.data.medicoUsuarioId,
      aseguradoId: this.aseguradoSelected?.aseguradoId,
      grupoFamiliarId: this.aseguradoSelected?.grupoFamiliarId,
      numeroAtenciones: this.f.cantidadProgramacion.value,
      estadoReservaId: this.verifiedVigencia ? 2 : 1,
      isNuevo: this.f.isNuevo.value,
      dataRehabilitacion: this.fichasSeleccionadas,
      numeroInicioSesion: this.f.numeroInicioSesion.value
    }
    this.rehabilitacionService.postRehabilitacion(data).subscribe({
      next: (x: any) => {
        this.close(true);
        this.printFichaRehabilitacion(x);
        this.messageService.add({ severity: 'success', summary: '¡Registro exitoso!', detail: 'Se guardo correctamente', });
      },
      error: (error: any) => {
        this.dataForm.enable();
        this.messageService.add({ severity: 'warn', summary: 'Error', detail: error?.detail, });
        this.getHoras();
      },
      complete: () => {
        this.dataForm.enable();
      },
    });
  }

  get f() {
    return this.dataForm.controls;
  }

  close(type: boolean) {
    this.verifiedVigencia = false;
    this.fichasSeleccionadas = [];
    this.dataForm.enable();
    this.dataForm.reset();
    this.toggle = false;
    this.aseguradoSelected = null;
    this.aseguradoAsignado = false;
    this.buildForm();
    this.onClosed.emit(type);
  }

  async selectAsegurado(item: any) {
    this.imageToShow = null;
    this.img = false;
    this.aseguradoAsignado = true;
    this.aseguradoSelected = await lastValueFrom(this.vigenciaService.getEstadoMora({ aseguradoId: item.aseguradoId }));
    if (this.aseguradoSelected) {
      this.getImagenAsegurado();
    }
  }

  async getImagenAsegurado() {
    const img = await lastValueFrom(this.aseguradosService.getImagenAsegurado({ aseguradoId: this.aseguradoSelected?.aseguradoId }));
    if (img?.imagen.length && img?.imagen != "Sin Fotografia") {
      this.aseguradoSelected.imagen = img?.imagen;
      this.createImageFromBlob();
    }
  }

  createImageFromBlob() {
    if (this.aseguradoSelected.imagen.length && this.aseguradoSelected.imagen != "Sin Fotografia") {
      const objectURL = 'data:image/png;base64,' + this.aseguradoSelected.imagen
      this.imageToShow = this.sanitizer.bypassSecurityTrustUrl(objectURL);
      this.img = true;
    } else {
      this.img = false;
    }
  }

  newSearch() {
    this.buildForm();
    this.aseguradoAsignado = false;
    this.aseguradoSelected = null;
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

  verifyVigencia() {
    if (this.aseguradoSelected) {
      this.openFormVerify = true;
      this.verifiedVigencia = false;
    }
  }

  handleCloseVerify($event: boolean) {
    this.openFormVerify = $event;
    if ($event) {
      this.openFormVerify = false;
      this.verifiedVigencia = true;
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
    this.searchAsegurados = '';
    this.getHoras();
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
    this.searchAsegurados = '';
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
    const numeroAtenciones = this.f.cantidadProgramacion.value - this.f.numeroInicioSesion.value + 1;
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
      this.saveProgramacionRehabilitacion();
    } else {
      this.dataForm.enable();
    }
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
      userInfo: dataRehabilitacion.usuarioCreacion,
    };
    this.reporteService.printFichaRehabilitacion(data);
  }
}
