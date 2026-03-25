import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { ConsultorioUsuarioService, PersonalService } from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { CentroMedicoService, ConsultorioService } from '@pgr-cns/services/vigencia';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { MenubarService, UbicacionService } from '@pgr-cns/shared/components';
import { MessageService } from 'primeng/api';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-consultorio-usuario-form',
  templateUrl: './consultorio-usuario-form.component.html',
  styleUrls: ['./consultorio-usuario-form.component.scss']
})
export class ConsultorioUsuarioFormComponent implements OnInit, OnChanges {
  @Input() toggle = false;
  @Input() data: any;
  @Input() regionalId = 0;
  @Input() centroMedicoId = 0;
  @Input() params: any;
  @Output() onClosed = new EventEmitter();

  consultorioDisponible: any;
  personaImagen: any;
  imageToShow: any;
  isImageLoading!: boolean;
  asignacionMedicoId = 0;
  dataForm: FormGroup = this.fb.group({});
  title = 'Nueva asignación';
  user: any;
  asegurado: any;
  consultorio: any;

  usuarios: any = [];

  regionales: any = [];
  centrosMedicos: any = [];
  consultorios: any = [];
  consultoriosCopy: any = [];

  searchBusqueda = '';
  searchBusquedaRight = '';

  selectedConsultoriosLeft: any[] = [];
  selectedConsultoriosRight: any[] = [];

  filteredConsultoriosLeft: any[] = [];
  filteredConsultoriosRight: any[] = [];
  filteredConsultoriosRightCopy: any[] = [];

  allCentrosMedicos: any = [];
  allConsultorios: any = [];

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private ubicacionService: UbicacionService,
    private centroMedicoService: CentroMedicoService,
    private consultorioUsuarioService: ConsultorioUsuarioService,
    private personalService: PersonalService,
    private consultorioService: ConsultorioService,
    private menuBarService: MenubarService,
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if ('params' in changes) {
      if (this.params) {
        this.setDataDropdowns();
      }
    }
    if ('toggle' in changes) {
      if (this.toggle) {
        this.buildForm();
        if (this.data) {
          this.setValueForm();
          this.title = 'Editar asignación';
        } else {
          this.title = 'Nueva asignación';
        }
      }
    }

  }

  ngOnInit(): void {
    this.getDataDropdowns();
    this.buildForm();
  }

  setDataDropdowns() {
    this.regionales = this.menuBarService.hideOptions(
      'regional',
      this.regionales,
      'id',
      this.params,
      null
    );
  }

  getDataDropdowns() {
    forkJoin([
      this.centroMedicoService.getAllCentros(),
      this.consultorioService.getAllConsultorios({}),
      this.ubicacionService.getAll({})
    ]).subscribe((allResult: any) => {
      this.allCentrosMedicos = allResult[0];
      this.allConsultorios = allResult[1];
      this.regionales = allResult[2];
    });
  }

  buildForm() {
    this.dataForm = this.fb.group({
      usuario: [null, Validators.required],
      idsRegional: [null],
      idsCentros: [null],
      idsConsultorio: [null, Validators.required],
      estado: [true],
      isAdmin: [false],
      regionalId: [this.regionalId > 0 ? this.regionalId : null],
      centroMedicoId: [this.centroMedicoId > 0 ? this.centroMedicoId : null],
    });
    if (this.regionalId > 0) {
      this.onChangeRegional()
    }
    this.centrosMedicos = this.consultorios = this.filteredConsultoriosLeft = this.filteredConsultoriosRight = this.filteredConsultoriosRightCopy = [];
  }

  get f() {
    return this.dataForm.controls;
  }

  setValueForm() {
    this.dataForm.setValue({
      idsRegional: this.data.idsRegional,
      idsCentros: this.data.idsCentros,
      idsConsultorio: this.data.idsConsultorio,
      estado: this.data.estado,
      isAdmin: this.data.isAdmin,
      usuario: this.data.usuario,
      regionalId: this.regionalId > 0 ? this.regionalId : null,
      centroMedicoId: this.centroMedicoId > 0 ? this.centroMedicoId : null,
    });
    if (this.regionalId > 0) {
      this.onChangeRegional()
    }

    this.filteredConsultoriosRight = this.filteredConsultoriosRightCopy = this.data.idsConsultorio.flatMap((id: number) => {
      const cons = this.allConsultorios.find((c: any) => c.id === id);
      return cons ? [cons] : [];
    });


    if (this.filteredConsultoriosRightCopy.length > 0) {
      this.filteredConsultoriosRightCopy = this.filteredConsultoriosRight = this.filteredConsultoriosRightCopy.map((c: any) => {
        c.centroMedico = this.allCentrosMedicos.find((w: any) => w.id == c?.centroMedicoId);
        return c;
      });
    }
  }

  onChangeRegional() {
    this.centrosMedicos = this.filteredConsultoriosLeft = [];
    this.getCentrosMedicos();
  }

  async getCentrosMedicos() {
    this.centrosMedicos = await lastValueFrom(this.centroMedicoService.getAll({ ubicacionRegionalId: this.f.regionalId.value }));
    this.centrosMedicos = this.menuBarService.hideOptions(
      'centroMedico',
      this.centrosMedicos,
      'id',
      this.params,
      null
    );
    if (this.centrosMedicos.length == 1) {
      this.f['centroMedicoId'].setValue(this.centrosMedicos[0]?.id);
    }
    if (this.centrosMedicos.length == 1) {
      this.onChangeCentroMedico();
    }
  }

  async onChangeCentroMedico() {
    this.consultorios = await lastValueFrom(this.consultorioService.getAll({
      centroMedicoId: this.dataForm.controls.centroMedicoId.value,
      isEspecialidad: true,
    })
    );
    this.filteredConsultoriosLeft = this.consultorios.filter((c: any) =>
      !this.filteredConsultoriosRight.some(rc => rc.id === c.id)
    );
  }

  saveData() {
    if (!this.dataForm.valid) {
      this.dataForm.markAllAsTouched();
      return;
    }
    this.dataForm.disable();
    this.add();
  }

  async add() {
    const idsRegional = [...new Set(this.filteredConsultoriosRightCopy.map((w: any) => w.centroMedico.ubicacionRegionalId))];
    const idsCentros = [...new Set(this.filteredConsultoriosRightCopy.map((w: any) => w.centroMedicoId))];
    const idsConsultorio = [...new Set(this.filteredConsultoriosRightCopy.map((w: any) => w.id))];
    const data = {
      usuario: this.f.usuario.value,
      usuarioId: this.f.usuario.value.id,
      idsRegional: idsRegional,
      idsCentros: idsCentros,
      idsConsultorio: idsConsultorio,
      estado: this.f.estado.value,
      isAdmin: this.f.isAdmin.value
    };
    this.consultorioUsuarioService.post(data).subscribe({
      next: (x: any) => {
        this.close(true);
        this.messageService.add({
          severity: 'success', summary: '¡Registro exitoso!', detail: 'Se guardo correctamente'
        });
      },
      error: () => {
        this.dataForm.enable();
        this.messageService.add({ severity: 'warn', summary: 'Error', detail: 'No se pudo guardar el registro' });
      },
      complete: () => {
        this.dataForm.enable();
      },
    });
  }

  async searchUsuarios(event: any) {
    this.usuarios = await this.personalService.getAll(event.target.value, true);
  }

  filterConsultorios() {
    this.filteredConsultoriosLeft = this.consultorios.filter((c: any) =>
      c.descripcion.toLowerCase().includes(this.searchBusqueda.toLowerCase()) &&
      !this.filteredConsultoriosRight.includes(c)
    );
  }

  filterConsultoriosRight() {
    this.filteredConsultoriosRight = this.filteredConsultoriosRightCopy.filter(c =>
      c.descripcion.toLowerCase().includes(this.searchBusquedaRight.toLowerCase())
    );
  }

  moveToRight() {
    this.selectedConsultoriosLeft = this.selectedConsultoriosLeft.map((c: any) => {
      c.centroMedico = this.allCentrosMedicos.find((w: any) => w.id == c.centroMedicoId);
      return c;
    });
    this.filteredConsultoriosRightCopy = this.filteredConsultoriosRight = this.filteredConsultoriosRightCopy.concat(this.selectedConsultoriosLeft);
    this.filteredConsultoriosLeft = this.filteredConsultoriosLeft.filter(c => !this.selectedConsultoriosLeft.includes(c));
    this.selectedConsultoriosLeft = [];
    const idsConsultorio = this.filteredConsultoriosRightCopy.map((w: any) => { return w.id; });
    this.f.idsConsultorio.setValue(idsConsultorio);
  }

  moveToLeft() {
    this.filteredConsultoriosLeft = this.filteredConsultoriosLeft.concat(this.selectedConsultoriosRight);
    this.filteredConsultoriosRightCopy = this.filteredConsultoriosRight = this.filteredConsultoriosRightCopy.filter(c =>
      !this.selectedConsultoriosRight.includes(c)
    );
    this.selectedConsultoriosRight = [];
    this.filterConsultorios();
    const idsConsultorio = this.filteredConsultoriosRightCopy.map((w: any) => { return w.id; });
    this.f.idsConsultorio.setValue(idsConsultorio);
  }

  onSelectConsultorio(event: any, side: string) {
    if (side === 'left') {
      this.selectedConsultoriosLeft = event;
    } else if (side === 'right') {
      this.selectedConsultoriosRight = event;
    }
  }

  close(type: boolean) {
    this.dataForm.enable();
    this.dataForm.reset();
    this.toggle = false;
    this.buildForm();
    this.onClosed.emit(type);
  }

}
