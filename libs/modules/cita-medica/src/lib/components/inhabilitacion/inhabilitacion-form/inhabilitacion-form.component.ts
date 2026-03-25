import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { Inhabilitacion, Medico, Reserva, Usuario } from '@pgr-cns/models/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { CentroMedico, Consultorio } from '@pgr-cns/models/vigencia';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { ConsultorioHorarioService, InhabilitacionService } from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { CentroMedicoService, ConsultorioService } from '@pgr-cns/services/vigencia';
import { ConfirmationService, ConfirmEventType, MessageService } from 'primeng/api';
import { forkJoin, lastValueFrom } from 'rxjs';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { MenubarService } from '@pgr-cns/shared/components';

@Component({
  selector: 'pgr-cns-inhabilitacion-form',
  templateUrl: './inhabilitacion-form.component.html',
  styleUrls: ['./inhabilitacion-form.component.scss']
})
export class InhabilitacionFormComponent implements OnInit, OnChanges {
  @Input() params: unknown;
  @Input() regionalId!: number;
  @Input() centroMedicoId!: number;
  @Input() toggle = false;
  @Input() data!: Inhabilitacion;
  @Output() onClosed = new EventEmitter();

  medicos: Usuario[] = [];
  centros: CentroMedico[] = [];
  consultorios: Consultorio[] = [];
  consultoriosCopy = this.consultorios;

  dataForm: FormGroup = this.fb.group({});
  title = 'Agregar Inhabilitacion';
  personas: any = [];
  minDate: Date = new Date();
  minDateFin: Date = this.minDate;
  centrosMedicos: any[] = [];
  selectedCities: any[] = [];

  medicosReservas: Medico[] = [];
  validationMedico = false;
  medicoConsultorios: any;

  openFormConsultorioMedico = false;
  medicoSeleccionado: any;
  idPendiente: any;
  seleccionPrevia: any = [];

  listaMedicos: any = [];
  selectedMedicos: any[] = [];

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private consultorioHorarioService: ConsultorioHorarioService,
    private inhabilitacionService: InhabilitacionService,
    private centroMedicoService: CentroMedicoService,
    private datePipe: DatePipe,
    private consultorioService: ConsultorioService,
    private menuBarService: MenubarService,
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        this.buildForm();
        this.getDataDropdowns();
        this.getCentrosMedicos();
        if (this.data) {
          this.setValueForm();
          this.title = 'Editar Inhabilitacion';
        } else {
          this.title = 'Agregar Inhabilitacion';
        }
      }
    }

    if ('regionalId' in changes) {
      if (this.regionalId) {
        this.getCentrosMedicos();
      }
    }
  }

  ngOnInit(): void {
    this.buildForm();
    this.getDataDropdowns();
  }

  getDataDropdowns() {
    forkJoin([this.consultorioService.getAllConsultorios({})]).subscribe((allResult: any) => {
      this.consultoriosCopy = allResult[0];
    });
  }

  async getCentrosMedicos() {
    this.centrosMedicos = await lastValueFrom(this.centroMedicoService.getAll({ ubicacionRegionalId: this.regionalId }));
    this.centrosMedicos = this.menuBarService.hideOptions(
      'centroMedico',
      this.centrosMedicos,
      'id',
      this.params,
      null
    );
    if (this.centrosMedicos.length == 1) {
      this.f.idsCentroMedico.setValue([this.centrosMedicos[0].id]);
      this.getConsultorios();
    }
  }

  onChangeCentroMedico() {
    this.getConsultorios();
  }

  getConsultorios() {
    this.consultorios = [];
    this.consultorios = this.consultoriosCopy.filter((x: Consultorio) =>
      this.dataForm.controls.idsCentroMedico.value.some((sc: number) => sc === Number(x.centroMedicoId)
      ));
    this.consultorios = this.consultorios
      .map((x: Consultorio) => {
        if (this.centrosMedicos.length == 1) {
          x.centroMedico = x.descripcion;
        } else {
          x.centroMedico = `${this.centrosMedicos.find((w: CentroMedico) => w.id == x.centroMedicoId)?.descripcion} - ${x.descripcion}`;
        }
        return x;
      })
      .sort((a: any, b: any) => {
        if (a.centroMedico < b.centroMedico) {
          return -1;
        } else if (a.centroMedico > b.centroMedico) {
          return 1;
        }
        return 0;
      });
    this.onChangeConsultorios();
  }

  onChangeConsultorios() {
    this.getMedicos();
  }

  async getMedicos() {
    const data: any = { idsCentroMedico: this.dataForm.controls.idsCentroMedico.value };
    if (this.dataForm.controls.idsConsultorio.value) {
      data.idsConsultorio = this.dataForm.controls.idsConsultorio.value;
    }
    this.medicos = await lastValueFrom(this.consultorioHorarioService.getMedicos(data));
    this.medicos.map((w: Usuario) => {
      w.centroMedico = this.centrosMedicos.find((x: CentroMedico) => x.id == w.centroMedicoId)
    });
    const medicosSelected = this.medicos.filter((x: Usuario) =>
      this.dataForm.controls.idsMedicoUsuario.value?.some((sc: string) => sc == x.id));

    this.selectedMedicos = medicosSelected;
    this.dataForm.controls.idsMedicoUsuario.setValue(medicosSelected.map((x: Usuario) => { return x.id }))
  }

  buildForm() {
    this.dataForm = this.fb.group(
      {
        id: [null],
        descripcion: ['', [Validators.required]],
        fechaInicio: [new Date(), [Validators.required]],
        fechaFin: [new Date(), [Validators.required]],
        horaInicio: [null, [Validators.required]],
        horaFin: [null, [Validators.required]],
        estado: [true],
        horarioCompleto: [false],
        allCentros: [false],
        allMedicos: [false],
        idsCentroMedico: [null, [Validators.required]],
        idsConsultorio: [null],
        idsMedicoUsuario: [[], [Validators.required]],
        excepcionMedicoUsuario: [],
      },
      {
        validators: [this.fechaInicioMenorFechaFinValidator],
      }
    );
  }

  fechaInicioMenorFechaFinValidator(form: FormGroup) {
    const fechaInicio = form.get('fechaInicio')?.value;
    const fechaFin = form.get('fechaFin')?.value;

    if (fechaInicio && fechaFin && fechaInicio > fechaFin) {
      return { fechaInvalidas: true };
    }

    return null;
  }

  setValueForm() {
    const fecha = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    const fechaIni = Date.parse(this.data.fechaInicio);
    const fechaFin = Date.parse(this.data.fechaFin);
    const horaInicio = Date.parse(`${fecha} ${this.data.horaInicio}`);
    const horaFin = Date.parse(`${fecha} ${this.data.horaFin}`);
    this.dataForm.setValue({
      id: this.data.id,
      descripcion: this.data.descripcion,
      fechaInicio: new Date(fechaIni),
      fechaFin: new Date(fechaFin),
      horaInicio: new Date(horaInicio),
      horaFin: new Date(horaFin),
      estado: this.data.estado,

      horarioCompleto: this.data.horarioCompleto,
      allCentros: false,
      allMedicos: false,
      idsCentroMedico: this.data.idsCentroMedico,
      idsConsultorio: null,
      idsMedicoUsuario: this.data.idsMedicoUsuario,
      excepcionMedicoUsuario: this.data.excepcionMedicoUsuario,
    });
    this.getMedicos();

  }

  saveData() {
    if (!this.dataForm.valid) {
      this.dataForm.markAllAsTouched();
      return;
    }
    this.dataForm.disable();
    if (this.title.indexOf('Agregar') > -1) this.add();
    else this.edit();
  }

  async add() {
    const data = {
      idsCentroMedico: this.f.idsCentroMedico.value,
      idsMedicoUsuario: this.f.idsMedicoUsuario.value,
      fechaInicio: this.datePipe.transform(this.f.fechaInicio.value, 'yyyy-MM-dd'),
      fechaFin: this.datePipe.transform(this.f.fechaFin.value, 'yyyy-MM-dd'),
      horaInicio: this.f.horarioCompleto.value ? '' : this.f.horaInicio.value.getHours() + ':' + this.f.horaInicio.value.getMinutes(),
      horaFin: this.f.horarioCompleto.value ? '' : this.f.horaFin.value.getHours() + ':' + this.f.horaFin.value.getMinutes(),
      horarioCompleto: this.f.horarioCompleto.value,
    };
    this.medicosReservas = await lastValueFrom(this.inhabilitacionService.getReservasMedico(data));
    if (this.medicosReservas.length > 0) {
      this.validationMedico = true;
      this.medicosReservas = this.medicosReservas.map((x: Medico) => {
        x.reservasFiltradas = x.reservas;
        const cons: any = this.getConsultoriosReservas(x.reservas);
        x.consultorios = cons;
        x.consultorioSelected = cons.length == 1 ? cons[0].id : 0;
        return x;
      });
    } else {
      this.registerAdd();
    }
  }


  registerAdd() {
    const data = {
      idsCentroMedico: this.f.idsCentroMedico.value,
      idsMedicoUsuario: this.f.idsMedicoUsuario.value,
      descripcion: this.f.descripcion.value,
      fechaInicio: this.datePipe.transform(this.f.fechaInicio.value, 'yyyy-MM-dd'),
      fechaFin: this.datePipe.transform(this.f.fechaFin.value, 'yyyy-MM-dd'),
      horaInicio: this.f.horarioCompleto.value ? '' : this.f.horaInicio.value.getHours() + ':' + this.f.horaInicio.value.getMinutes(),
      horaFin: this.f.horarioCompleto.value ? '' : this.f.horaFin.value.getHours() + ':' + this.f.horaFin.value.getMinutes(),
      horarioCompleto: this.f.horarioCompleto.value,
      regionalId: this.regionalId,
      tipoRegistro: 2,
    };
    this.inhabilitacionService.postAll(data).subscribe({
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

  async edit() {
    const data = {
      idsCentroMedico: this.f.idsCentroMedico.value,
      idsMedicoUsuario: this.f.idsMedicoUsuario.value,
      fechaInicio: this.datePipe.transform(this.f.fechaInicio.value, 'yyyy-MM-dd'),
      fechaFin: this.datePipe.transform(this.f.fechaFin.value, 'yyyy-MM-dd'),
      horaInicio: this.f.horarioCompleto.value ? '' : this.f.horaInicio.value.getHours() + ':' + this.f.horaInicio.value.getMinutes(),
      horaFin: this.f.horarioCompleto.value ? '' : this.f.horaFin.value.getHours() + ':' + this.f.horaFin.value.getMinutes(),
      horarioCompleto: this.f.horarioCompleto.value,
    };
    this.medicosReservas = await lastValueFrom(this.inhabilitacionService.getReservasMedico(data));
    if (this.medicosReservas.length > 0) {
      this.validationMedico = true;
      this.medicosReservas = this.medicosReservas.map((x: Medico) => {
        x.reservasFiltradas = x.reservas;
        const cons: any = this.getConsultoriosReservas(x.reservas);
        x.consultorios = cons;
        x.consultorioSelected = cons.length == 1 ? cons[0].id : 0;
        return x;
      });
    } else {
      this.registerEdit();
    }
  }

  registerEdit() {
    const data = {
      idsCentroMedico: this.f.idsCentroMedico.value,
      idsMedicoUsuario: this.f.idsMedicoUsuario.value,
      descripcion: this.f.descripcion.value,
      fechaInicio: this.datePipe.transform(this.f.fechaInicio.value, 'yyyy-MM-dd'),
      fechaFin: this.datePipe.transform(this.f.fechaFin.value, 'yyyy-MM-dd'),
      horaInicio: this.f.horarioCompleto.value ? '' : this.f.horaInicio.value.getHours() + ':' + this.f.horaInicio.value.getMinutes(),
      horaFin: this.f.horarioCompleto.value ? '' : this.f.horaFin.value.getHours() + ':' + this.f.horaFin.value.getMinutes(),
      horarioCompleto: this.f.horarioCompleto.value,
      regionalId: this.regionalId,
      tipoRegistro: 2,
      estado: this.f.estado.value,
    };
    this.inhabilitacionService.putAll(this.f.id.value, data).subscribe({
      next: () => {
        this.close(true);
        this.messageService.add({
          severity: 'success',
          summary: '¡Registro exitoso!',
          detail: 'Se edito correctamente',
        });
      },
      error: () => {
        this.dataForm.enable();
        this.messageService.add({
          severity: 'warn',
          summary: 'Error',
          detail: 'No se pudo editar el registro',
        });
      },
      complete: () => {
        this.dataForm.enable();
      },
    });
  }
  register() {
    if (this.title.indexOf('Agregar') > -1) this.registerAdd();
    else this.registerEdit();
    this.closeValidation();
  }

  close(type: boolean) {
    this.medicos = [];
    this.dataForm.enable();
    this.dataForm.reset();
    this.toggle = false;
    this.buildForm();
    this.onClosed.emit(type);
  }

  closeValidation() {
    this.medicosReservas = [];
    this.validationMedico = false;
    this.dataForm.enable();
  }

  get f() {
    return this.dataForm.controls;
  }

  onChangeFechaFin() {
    this.f.fechaFin.setValue(null);
    this.f.fechaFin.removeValidators(Validators.required);
    if (this.f.isFechaFin.value) {
      this.f.fechaFin.addValidators(Validators.required);
    }
    this.f.fechaFin.updateValueAndValidity();
  }

  onSelectFechaInicio() {
    this.minDateFin = this.f.fechaInicio.value;
  }

  changeHorarioCompleto() {
    this.f.horaInicio.setValue(null);
    this.f.horaFin.setValue(null);
    this.f.horaInicio.removeValidators(Validators.required);
    this.f.horaFin.removeValidators(Validators.required);
    if (this.f.horarioCompleto.value == false) {
      this.f.horaInicio.addValidators(Validators.required);
      this.f.horaFin.addValidators(Validators.required);
    }
    this.f.horaInicio.updateValueAndValidity();
    this.f.horaFin.updateValueAndValidity();

  }

  async confirmarSeleccion(event: any) {
    if (this.f['idsMedicoUsuario'].value.length > this.listaMedicos.length) {
      const seleccionados: string[] = event.value;
      const ultimoId = seleccionados[seleccionados.length - 1];
      const med = this.medicos.find((w: any) => w.id == ultimoId);
      const cons = await lastValueFrom(this.consultorioHorarioService.getConsultoriosByMedico({
        centroMedicoId: this.centroMedicoId,
        medicoUsuarioId: ultimoId
      }));
      const consDesc = cons.map((x: any) => {
        const descripcion = this.consultorios.find((w: any) => w.id == x)?.descripcion;
        return descripcion;
      });
      this.medicoConsultorios = {
        medico: med,
        consultorios: consDesc
      };
      this.openFormConsultorioMedico = true;
    } else {
      this.listaMedicos = this.f['idsMedicoUsuario'].value;
    }
  }

  aceptarSeleccion() {
    this.listaMedicos = this.f['idsMedicoUsuario'].value;
    this.openFormConsultorioMedico = false;
  }

  cancelarSeleccion() {
    this.f['idsMedicoUsuario'].setValue(this.listaMedicos);
    this.openFormConsultorioMedico = false;
  }

  onHeaderCheckboxToggle(event: any) {
    if (event.checked) {
      this.selectedMedicos = [...this.medicos];
      this.f['idsMedicoUsuario'].setValue(this.medicos.map(m => m.id));
      // Mostrar diálogo de confirmación cuando se seleccionan todos los médicos
      if (this.medicos.length > 1) {
        this.openFormConsultorioMedico = true;
      }
    } else {
      this.selectedMedicos = [];
      this.f['idsMedicoUsuario'].setValue([]);
    }
    this.listaMedicos = this.f['idsMedicoUsuario'].value;
  }

  onMedicoSelect(event: any) {
    this.updateFormValue();
    this.confirmarSeleccion({ value: this.selectedMedicos.map(m => m.id) });
  }

  onMedicoUnselect(event: any) {
    this.updateFormValue();
    this.listaMedicos = this.f['idsMedicoUsuario'].value;
  }

  private updateFormValue() {
    const selectedIds = this.selectedMedicos.map(medico => medico.id);
    this.f['idsMedicoUsuario'].setValue(selectedIds);
  }

  getConsultoriosReservas(item: any[]): number[] {
    const uniqueConsultorios = item.reduce((acc: number[], curr) => {
      const id = curr.consultorioId;
      if (id !== undefined && !acc.includes(id)) {
        acc.push(id);
      }
      return acc;
    }, []);

    let consDesc = uniqueConsultorios.map((x: any) => {
      const w: any = {
        id: x, descripcion: this.consultorios.find((w: any) => w.id == x)?.descripcion
      }
      return w;
    });
    if (consDesc.length > 1) {
      consDesc = [{ id: 0, descripcion: 'TODOS' }, ...consDesc];
    }
    return consDesc;
  }

  onSelectConsultorioReservas(item: Medico) {
    if (item.consultorioSelected == 0) {
      item.reservasFiltradas = item.reservas;
    } else {
      item.reservasFiltradas = item.reservas.filter((x: Reserva) => x.consultorioId == item.consultorioSelected);
    }
  }

  getTipoReserva(tipoReserva: number) {
    switch (tipoReserva) {
      case 1:
      case 2: return "Vigencia";
      // case 1: return "";
      // case 2: return "";
      case 3: return "Reconsulta";
      case 4: return "Transferencia";
      case 5: return "Transferencia AVC-08";
      case 6: return "Reprogramación";
      case 7: return "Referencia";
      case 8: return "Traspaso";
      case 9: return "Adicional";
      default: return "";
    }
  }
  onSelectAll() {
//
  }
}
