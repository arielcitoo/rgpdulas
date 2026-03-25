import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';
import { DatePipe } from '@angular/common';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AseguradosService, ConsultorioHorarioService, HorasService, KardexService, ReservasService } from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { MenubarService, UbicacionService } from '@pgr-cns/shared/components';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { CentroMedicoService, ConsultorioService } from '@pgr-cns/services/vigencia';

@Component({
  selector: 'pgr-cns-traspaso-form',
  templateUrl: './traspaso-form.component.html',
  styleUrls: ['./traspaso-form.component.scss']
})
export class TraspasoFormComponent implements OnInit, OnChanges {
  @Input() toggle = false;
  @Input() params: any;
  @Input() consultorioId = 0;
  @Output() onClosed = new EventEmitter();

  consultorioDisponible: any;
  personaImagen: any;
  imageToShow: any;
  isImageLoading!: boolean;
  asignacionMedicoId = 0;
  dataForm: FormGroup = this.fb.group({});
  title = 'Traspaso de Reservas';
  user: any;
  asegurado: any;
  consultorio: any;
  regionales: any = [];
  centrosMedicos: any = [];
  consultorios: any = [];
  medicos: any = [];
  medicosTraspaso: any = [];
  horas: any = [];
  asegurados: any = [];
  url = '';
  minDate: Date = new Date();
  idConsultorios: any = [];
  horarios: any;
  horariosTraspaso: any;
  diasSemana: string[] = ['DOM', 'LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB'];
  selectedReservas: any[] = [];
  searchAsegurados = '';
  listaReservas: any = [];
  listaReservasCopy: any = [];

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private ubicacionService: UbicacionService,
    private centroMedicoService: CentroMedicoService,
    private consultorioService: ConsultorioService,
    private aseguradosService: AseguradosService,
    private horasService: HorasService,
    private reservasService: ReservasService,
    private pipe: DatePipe,
    private menuBarService: MenubarService,
    private consultorioHorarioService: ConsultorioHorarioService,
    private kardexService: KardexService,
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        if (this.params) {
          this.getRegionales();
        }
      }
    }
  }

  ngOnInit(): void {
    this.buildForm();
  }

  async getRegionales() {
    if (this.regionales.length == 0) {
      this.regionales = await lastValueFrom(this.ubicacionService.getAll({}));
    }
    if (this.regionales.length == 1) {
      this.f.regionalId.disable();
    }
    this.regionales = this.menuBarService.hideOptions(
      'regional',
      this.regionales,
      'id',
      this.params,
      null
    );
    this.f.regionalId.setValue(this.regionales.length > 1 ? null : this.regionales[0].id);
    if (this.f.regionalId.value > 0) {
      this.getCentrosMedicos();
    }
  }

  onChangeRegional() {
    this.getCentrosMedicos();
  }

  async getCentrosMedicos() {
    this.centrosMedicos = null;
    this.centrosMedicos = await lastValueFrom(this.centroMedicoService.getAll({ ubicacionRegionalId: this.dataForm.controls.regionalId.value }));
    if (this.centrosMedicos.length == 1) {
      this.f.centroMedicoId.disable();
    }
    this.centrosMedicos = this.menuBarService.hideOptions(
      'centroMedico',
      this.centrosMedicos,
      'id',
      this.params,
      null
    );
    this.f.centroMedicoId.setValue(this.centrosMedicos.length > 1 ? 0 : this.centrosMedicos[0].id);
    if (this.f.centroMedicoId.value > 0) {
      this.getConsultorios();
    }
  }

  onChangeCentroMedico() {
    this.getConsultorios();
  }

  async getConsultorios() {
    this.consultorios = null;
    this.medicos = [];
    const consultorioHorarios = await lastValueFrom(this.consultorioHorarioService.getByCentroMedico(
      { centroMedicoId: this.dataForm.controls.centroMedicoId.value }));
    if (consultorioHorarios.length > 0) {
      this.idConsultorios = consultorioHorarios.map((x: any) => {
        return x.consultorioId;
      });
      this.consultorios = await lastValueFrom(
        this.consultorioService.getByIds({
          ids: this.idConsultorios
          // , isEspecialidad: false
        })
      );
    } else {
      this.messageService.add({
        severity: 'warn',
        summary: 'Alerta',
        detail: 'El centro médico no tiene consultorios configurados para la reserva de fichas.',
      });
    }

    if (this.consultorioId > 0) {
      this.f.consultorioId.setValue(this.consultorioId);
    }
    if (this.f.consultorioId.value > 0) {
      this.getMedicos();
    }
  }

  onChangeConsultorio() {
    this.medicos = [];
    this.f.medicoId.setValue(null);
    this.listaReservas = this.listaReservasCopy = [];
    this.f.idsReservas.setValue(null);
    this.getMedicos();
  }

  async getMedicos() {
    const data = {
      consultorioId: this.f.consultorioId.value,
      fecha: this.pipe.transform(this.f.fechaReserva.value, 'yyyy-MM-dd')
    };
    this.medicos = await lastValueFrom(this.consultorioHorarioService.getMedicosByConsultorio(data));
    if (this.medicos.length > 0) {
      this.f.medicoId.setValue(this.medicos.length == 1 ? this.medicos[0].id : '');
      if (this.f.medicoId.value != '') {
        this.onChangeMedico();
      }
    }
  }

  onChangeMedico() {
    this.listaReservas = this.listaReservasCopy = [];
    this.getHorarios();
    this.getReservas();
  }

  async getHorarios() {
    const data = {
      consultorioId: this.f.consultorioId.value,
      medicoUsuarioId: this.f.medicoId.value,
      fecha: this.pipe.transform(this.f.fechaReserva.value, 'yyyy-MM-dd')
    };
    this.horarios = await lastValueFrom(this.consultorioHorarioService.getHorarios(data));
  }

  async getReservas() {
    this.listaReservasCopy = this.listaReservas = await lastValueFrom(this.kardexService.getReservasByConsultorio({
      consultorioId: this.f.consultorioId.value,
      medicoUsuarioId: this.f.medicoId.value,
      fechaReserva: this.pipe.transform(this.f.fechaReserva.value, 'yyyy-MM-dd')
    }));
    if (this.listaReservas.length > 0) {
      this.listaReservasCopy = this.listaReservas = this.listaReservas.map((res: any) => {
        if (res.noAseguradoId > 0) {
          res.descripcion = `${res.noAsegurado.nombres} ${res.noAsegurado.paterno} ${res.noAsegurado.materno}`;
        } else {
          res.descripcion = `${res.asegurado.nombres} ${res.asegurado.paterno} ${res.asegurado.materno}`;
        }
        return res;
      });
    }
    if (this.listaReservasCopy.length > 0) {
      this.listaReservasCopy = this.listaReservas = this.listaReservasCopy.filter((x: any) => x.estadoReservaId < 3);
    }
  }

  onChangeConsultorioTraspaso() {
    this.medicosTraspaso = [];
    this.f.medicoTraspasoId.setValue(null);
    this.horas = [];
    this.f.idsHoras.setValue(null);
    this.getMedicosTraspaso();
  }

  async getMedicosTraspaso() {
    this.medicosTraspaso = await lastValueFrom(this.consultorioHorarioService.getMedicosByConsultorio(
      {
        consultorioId: this.f.consultorioTraspasoId.value,
        fecha: this.pipe.transform(this.f.fechaTraspaso.value, 'yyyy-MM-dd'),
      }));
    if (this.medicosTraspaso.length > 0) {
      this.f.medicoTraspasoId.setValue(this.medicosTraspaso[0].id);
    }
    else {
      this.messageService.add({
        severity: 'warn',
        summary: 'Alerta',
        detail: 'No se encontraron medicos disponibles para esta fecha',
      });
    }
    if (this.f.medicoTraspasoId.value != '') {
      this.getHorariosTraspaso();
    }
  }

  onChangeMedicoTraspaso() {
    this.horas = [];
    this.f.idsHoras.setValue(null);
    this.getHorariosTraspaso();
  }

  async getHorariosTraspaso() {
    const data = {
      consultorioId: this.f.consultorioTraspasoId.value,
      medicoUsuarioId: this.f.medicoTraspasoId.value,
      fecha: this.pipe.transform(this.f.fechaTraspaso.value, 'yyyy-MM-dd')
    };
    this.horariosTraspaso = await lastValueFrom(this.consultorioHorarioService.getHorarios(data));
    if (this.horariosTraspaso?.length > 0) {
      this.getHoras();
    }
  }

  async getHoras() {
    const data = { ids: this.horariosTraspaso.map((x: any) => { return x.consultorioHorarioId }), fechaReserva: this.pipe.transform(this.f.fechaTraspaso.value, 'yyyy-MM-dd') };
    this.horas = await this.horasService.getHorasTraspaso(data);
    if (this.horas) {
      this.horas = this.horas.filter((x: any) => x.horarioValido == true && x.inhabilitado == false);
    } else {
      this.messageService.add({ severity: 'warn', summary: 'Alerta', detail: 'El consultorio no tiene horarios disponibles' });
    }
  }

  buildForm() {
    this.horariosTraspaso = this.horarios = [];
    this.horas = this.listaReservas = this.listaReservasCopy = [];
    this.dataForm = this.fb.group({
      id: [null],
      regionalId: [null, [Validators.required]],
      centroMedicoId: [null, [Validators.required]],
      consultorioId: [null, [Validators.required]],
      // consultorioHorarioId: [null, [Validators.required]],
      medicoId: [null, [Validators.required]],
      fechaReserva: [new Date(), [Validators.required]],
      idsReservas: [null, [Validators.required]],

      consultorioTraspasoId: [null, [Validators.required]],
      fechaTraspaso: [null, [Validators.required]],
      // medicoTraspasoId: [null, [Validators.required]],
      medicoTraspasoId: [null, [Validators.required]],
      idsHoras: [null, [Validators.required]],
    });
  }

  saveData() {
    if (this.f.idsReservas.value?.length != this.f.idsHoras.value.length) {
      this.messageService.add({
        severity: 'warn', summary: 'Error', detail: 'La cantidad de horas debe ser igual a la cantidad de reservas',
      });
      return;
    }
    if (!this.dataForm.valid) {
      this.dataForm.markAllAsTouched();
      return;
    }
    this.dataForm.disable();
    this.traspaso();
  }

  async traspaso() {
    const dataTraspaso = this.horas.filter((x: any) => this.f.idsHoras.value.includes(x.id)).map((x: any) => {
      return {
        consultorioHorarioId: x.consultorioHorarioId,
        medicoUsuarioId: x.medicoUsuarioId,
        horaId: x.id
      }
    });

    const data = {
      idsReservas: this.f.idsReservas.value,
      fechaTraspaso: this.pipe.transform(this.f.fechaTraspaso.value, 'yyyy-MM-dd'),
      dataTraspaso: dataTraspaso,
    };
    this.reservasService.postTraspaso(data).subscribe({
      next: (x: any) => {
        this.close(true);
        this.messageService.add({ severity: 'success', summary: '¡Registro exitoso!', detail: 'Se guardo correctamente', });
      },
      error: () => {
        this.dataForm.enable();
        this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'No se pudo guardar el registro', });
      },
      complete: () => {
        this.dataForm.enable();
      },
    });
  }

  close(type: boolean) {
    this.dataForm.enable();
    this.dataForm.reset();
    this.toggle = false;
    this.horas = [];
    this.buildForm();
    this.onClosed.emit(type);
  }

  get f() {
    return this.dataForm.controls;
  }

  assignSchedule(id: number) {
    const hora = this.horas.find((d: any) => d.id == id && d.selected);
    if (hora) {
      hora.selected = false;
    } else {
      const horasSelected = this.horas.filter((x: any) => x.selected);
      if (this.f.idsReservas.value?.length > horasSelected.length) {
        this.horas.find((d: any) => d.id == id).selected = !this.horas.find((d: any) => d.id == id).selected;
      } else {
        this.messageService.add({
          severity: 'warn', summary: 'Alerta', detail: 'La cantidad de horas debe ser igual a la cantidad de reservas',
        });
      }
    }
    const horasSelected = this.horas.filter((x: any) => x.selected).map((x: any) => { return x.id });
    this.f.idsHoras.setValue(horasSelected);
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

  isDisabled(hora: any): boolean {
    const selectedHoras = this.dataForm.get('idsHoras')?.value || [];
    return (
      selectedHoras.length >= this.f.idsReservas.value?.length &&
      !selectedHoras.includes(hora.id)
    );
  }

  onListboxChange(event: any) {
    const selectedHoras = event.value;
    // const maxSelections = this.selectedReservas.length;
    const maxSelections = this.f.idsReservas.value?.length;

    if (selectedHoras.length > maxSelections) {
      selectedHoras.pop();
      this.dataForm.get('idsHoras')?.setValue([...selectedHoras]);
    }
  }

  filterReservas() {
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

  onSelectionChange(event: any) {
    const newSelection = event;

    const maxSelections = newSelection.length;

    let selectedHoras = this.dataForm.get('idsHoras')?.value || [];
    if (selectedHoras.length > maxSelections) {
      selectedHoras = selectedHoras.slice(0, maxSelections);
    }

    this.dataForm.get('idsHoras')?.setValue(selectedHoras);
  }

  changeSelectionReservas() {
    const idsRes = this.selectedReservas.map((x: any) => x.id);
    this.f.idsReservas.setValue(idsRes);
  }
}
