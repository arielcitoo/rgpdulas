/* eslint-disable @nrwl/nx/enforce-module-boundaries */
import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HorarioEnLineaService, KardexService } from '@pgr-cns/services/cita-medica';
import { CentroMedicoService, ConsultorioService } from '@pgr-cns/services/vigencia';
import { MenubarService, UbicacionService } from '@pgr-cns/shared/components';
import { HoraToDate } from 'libs/shared/components/src/lib/helpers/pipes/horaToDate.pipe';
import { MessageService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';
import { AddHoraComponent } from '../add-hora/add-hora.component';


@Component({
  selector: 'pgr-cns-horario-en-linea-form',
  templateUrl: './horario-en-linea-form.component.html',
  styleUrls: ['./horario-en-linea-form.component.scss']
})
export class HorarioEnLineaFormComponent implements OnInit {
  @Input() params: any;
  @Output() onChange = new EventEmitter();

  regionales: any = [];
  centrosMedicos: any = [];

  title!: string;
  data!: any;
  dataForm: FormGroup = this.fb.group({});
  diasAtencion: any = [
    { descripcion: 'Lunes', value: 1 },
    { descripcion: 'Martes', value: 2 },
    { descripcion: 'Miercoles', value: 3 },
    { descripcion: 'Jueves', value: 4 },
    { descripcion: 'Viernes', value: 5 },
    { descripcion: 'Sabado', value: 6 },
    { descripcion: 'Domingo', value: 0 },
  ];
  consultorios!: any[];
  consultoriosMedicos!: any[];
  consultoriosDisponibles!: any[];
  horasSelected: number[] = [];

  user: any;
  botonSave = false;
  type!: any;

  tapView = 0;
  state!: boolean;

  @ViewChild(AddHoraComponent) addHora!: AddHoraComponent;

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private ubicacionService: UbicacionService,
    private centroMedicoService: CentroMedicoService,
    private consultorioService: ConsultorioService,
    private horarioEnLineaService: HorarioEnLineaService,
    private menuBarService: MenubarService,
    private datePipe: DatePipe,
    private horaToDatePipe: HoraToDate,
    private kardexService: KardexService,
    private cdr: ChangeDetectorRef,
  ) { }

  ngOnInit(): void {
    this.buildForm();
  }

  showCreate() {
    this.buildForm();
    this.title = 'Nuevo Horario en Línea';
    this.type = 'create';
    this.getRegionales();
    this.data = {};
    this.tapView = 0;
    this.state = true;
  }

  async showEdit(record: any) {
    this.buildForm();
    this.title = 'Editar Horario en Línea';
    this.type = 'edit';
    this.data = record;
    this.getRegionales();
    this.loadDataForm();
    if (this.f.regionalId.value > 0) {
      this.getCentrosMedicos();
    }

    this.tapView = 0;
    this.state = true;
  }

  showAddHora(consultorio: any) {
    this.addHora.show(consultorio);
  }

  addHoraToConsultorio(data: any) {
    const index = this.consultoriosMedicos.findIndex(c => c.consultorioId === data.consultorioId && c.medicoUsuarioId === data.medicoUsuarioId);
    this.consultoriosMedicos[index].numeroFichas = data.horasSelected.length;
    this.consultoriosMedicos[index].horasEnLinea = data.horasSelected;
    let consultorios = this.consultoriosMedicos.map((item: any) => ({
      consultorioId: item.consultorioId,
      medicoUsuarioId: item.medicoUsuarioId,
      horasEnLinea: item.horasEnLinea ?? [],
    }));
    consultorios = consultorios.filter(item => item.horasEnLinea.length > 0);
    this.f.consultorios.setValue(consultorios);

    this.validateFichasLimit();
  }

  async getRegionales() {
    this.regionales = await lastValueFrom(this.ubicacionService.getAll({}));
    this.regionales = this.menuBarService.hideOptions('regional', this.regionales, 'id', this.params, null);

    if (this.type === 'create') {
      this.f.regionalId.setValue(this.regionales.length > 1 ? null : this.regionales[0].id);
      if (this.f.regionalId.value > 0) {
        this.getCentrosMedicos();
      }
    }
  }

  async getCentrosMedicos() {
    this.centrosMedicos = await lastValueFrom(this.centroMedicoService.getAll({ ubicacionRegionalId: this.dataForm.controls.regionalId.value }));
    this.centrosMedicos = this.menuBarService.hideOptions('centroMedico', this.centrosMedicos, 'id', this.params, null);
    if (this.type === 'create') {
      if (this.centrosMedicos.length > 1) {
        this.f.centroMedicoId.setValue(null);
      } else {
        this.f.centroMedicoId.setValue(this.centrosMedicos[0].id);
        this.getConsultorios(this.centrosMedicos[0].id);
        this.getConsultoriosMedicos(this.centrosMedicos[0].id);
      }
    }
    if (this.type === 'edit') {
      this.f.centroMedicoId.setValue(this.data.centroMedicoId);
      this.getConsultorios(this.data.centroMedicoId);
      this.getConsultoriosMedicos(this.data.centroMedicoId);
    }
  }

  getConsultorios(centroMedicoId: number) {
    this.consultorioService.getAll({ centroMedicoId: centroMedicoId }).subscribe((response: any) => {
      this.consultorios = response;
    })
  }

  getConsultoriosMedicos(centroMedicoId: number) {
    this.kardexService.getConsultorioMedicos({ centroMedicoId: centroMedicoId }).subscribe(
      (response: any) => {
        this.consultoriosMedicos = response.map((item: any) => {
          const info = this.getConsultorioDescripcion(item.consultorioId);
          const consultorioData = this.data.consultorios?.find((c: any) =>
            c.consultorioId === item.consultorioId &&
            c.medicoUsuarioId === item.medicoUsuarioId
          );
          return {
            ...item,
            consultorioDescripcion: info ? info.descripcion : '',
            numeroFichas: consultorioData ? consultorioData.horasEnLinea.length : 0,
            horasEnLinea: consultorioData ? consultorioData.horasEnLinea : []
          };
        });
      });
  }

  saveData() {
    if (this.dataForm.valid) {
      this.prepareData();
      if (this.type === 'create') {
        this.horarioEnLineaService.post(this.data).subscribe({
          next: () => {
            this.state = false;
            this.messageService.add({ severity: 'success', summary: '¡Registro exitoso!', detail: 'Se guardó correctamente' });
          },
          error: () => {
            this.dataForm.enable();
            this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'No se pudo guardar el registro' });
          },
        });
      } else if (this.type === 'edit') {
        this.horarioEnLineaService.put(this.data.id, this.data).subscribe({
          next: () => {
            this.state = false;
            this.messageService.add({ severity: 'success', summary: '¡Actualización exitosa!', detail: 'Se actualizó correctamente' });
          },
          error: () => {
            this.dataForm.enable();
            this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'No se pudo editar el registro' });
          },
        });
      }

    } else {
      this.dataForm.markAllAsTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Error',
        detail: 'Datos Incompletos o Incorrectos...!!',
      });
    }
  }

  buildForm() {
    this.dataForm = this.fb.group({
      id: [null],
      regionalId: [null, [Validators.required]],
      centroMedicoId: [null, [Validators.required]],
      horaApertura: [null, Validators.required],
      horaCierre: [null, Validators.required],
      diasAtencion: ['', [Validators.required]],
      cantidadFichas: [null, [Validators.required]],
      cantidadMiembros: [null, [Validators.required]],
      diasAnticipacion: [null, [Validators.required]],
      rangoHabilitacion: [null, Validators.required],
      consultorios: [[]],
    });
  }

  get f() {
    return this.dataForm.controls;
  }

  close() {
    this.onChange.emit();
    this.state = false;
  }

  onTabChange(newIndex: number) {
    if (this.tapView === 0 && newIndex === 1) {
      if (!this.isFirstTabValid()) {
        setTimeout(() => {
          this.tapView = 0;
        });
        this.messageService.add({
          severity: 'warn',
          summary: 'Formulario Incompleto',
          detail: 'Complete todos los campos obligatorios en la Configuración de Horario para continuar'
        });
        return;
      }
    }
    this.tapView = newIndex;
  }

  isFirstTabValid(): boolean {
    const firstTabControls = [
      'regionalId',
      'centroMedicoId',
      'horaApertura',
      'horaCierre',
      'diasAtencion',
      'cantidadFichas',
      'cantidadMiembros',
      'diasAnticipacion',
      'rangoHabilitacion'
    ];

    return firstTabControls.every(controlName => {
      const control = this.dataForm.get(controlName);
      return control && control.valid;
    });
  }

  nextTab() {
    if (this.isFirstTabValid()) {
      this.tapView = 1;
    } else {
      this.messageService.add({
        severity: 'warn',
        summary: 'Formulario Incompleto',
        detail: 'Complete todos los campos obligatorios para continuar'
      });
      const firstTabControls = [
        'regionalId', 'centroMedicoId', 'horaApertura', 'horaCierre',
        'diasAtencion', 'cantidadFichas', 'cantidadMiembros', 'diasAnticipacion', 'rangoHabilitacion'
      ];
      firstTabControls.forEach(controlName => {
        this.dataForm.get(controlName)?.markAsTouched();
      });
    }
  }

  previousTab() {
    this.tapView = 0;
  }

  validateFichasLimit() {
    const cantidadFichasHabilitadas = this.f.cantidadFichas.value;
    if (!cantidadFichasHabilitadas) return;

    const consultoriosExcedidos = this.consultoriosMedicos.filter(c =>
      c.numeroFichas > cantidadFichasHabilitadas
    );

    if (consultoriosExcedidos.length > 0) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Límite de Fichas Excedido',
        detail: `Algunos consultorios tienen más fichas (${consultoriosExcedidos[0].numeroFichas}) que las habilitadas (${cantidadFichasHabilitadas})`
      });
    }
  }

  isFichasLimitValid(): boolean {
    const cantidadFichasHabilitadas = this.f.cantidadFichas.value;
    if (!cantidadFichasHabilitadas) return true;

    return !this.consultoriosMedicos.some(c => c.numeroFichas > cantidadFichasHabilitadas);
  }

  isFormCompletelyValid(): boolean {
    return this.dataForm.valid && this.isFichasLimitValid();
  }

  getConsultorioDescripcion(id: number) {
    return this.consultorios.find((x: any) => x.id == id);
  }

  prepareData() {
    this.data = {
      id: this.f.id.value,
      regionalId: this.f.regionalId.value,
      centroMedicoId: this.f.centroMedicoId.value,
      horaApertura: this.datePipe.transform(this.f.horaApertura.value, 'HH:mm'),
      horaCierre: this.datePipe.transform(this.f.horaCierre.value, 'HH:mm'),
      diasAtencion: this.f.diasAtencion.value,
      cantidadFichas: this.f.cantidadFichas.value,
      cantidadMiembros: this.f.cantidadMiembros.value,
      diasAnticipacion: this.f.diasAnticipacion.value,
      rangoHabilitacion: this.f.rangoHabilitacion.value,
      consultorios: this.f.consultorios.value
    };
  }

  loadDataForm() {
    this.dataForm.setValue({
      id: this.data.id,
      regionalId: String(this.data.regionalId),
      centroMedicoId: this.data.centroMedicoId,
      horaApertura: this.horaToDatePipe.transform(this.data.horaApertura),
      horaCierre: this.horaToDatePipe.transform(this.data.horaCierre),
      diasAtencion: this.data.diasAtencion,
      cantidadFichas: this.data.cantidadFichas,
      cantidadMiembros: this.data.cantidadMiembros,
      diasAnticipacion: this.data.diasAnticipacion,
      rangoHabilitacion: this.data.rangoHabilitacion,
      consultorios: this.data.consultorios,
    });
  }
}

