import { Component, OnInit } from '@angular/core';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { ConsultorioUsuarioService } from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { CentroMedicoService } from '@pgr-cns/services/vigencia';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { LocalStorageService, MenubarService, UbicacionService } from '@pgr-cns/shared/components';
import { MenuItem, MessageService, ConfirmationService } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-consultorio-usuario',
  templateUrl: './consultorio-usuario.component.html',
  styleUrls: ['./consultorio-usuario.component.scss']
})
export class ConsultorioUsuarioComponent implements OnInit {
  data: any;
  items: any[] = [];
  total = 0;
  rows = 15;

  menuTable: MenuItem[] = [];
  search = '';

  selectedItem: any;

  showForm = false;
  blockGrid = false;
  loadingGrid = false;

  estados: any = [{ value: null, label: 'TODOS' }, { value: true, label: 'ACTIVO' }, { value: false, label: 'INACTIVO' }];
  estadoSelected: any = null;;

  openForm = false;
  dataForm: any;

  params: any;

  regionalId = 0;
  centroMedicoId = 0;

  regionales: any = [];
  regionalSelected: any;
  centrosMedicos: any = [];
  centroMedicoSelected: any;

  regional: any;
  centroMedico: any;

  constructor(
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private consultorioUsuarioService: ConsultorioUsuarioService,
    private centroMedicoService: CentroMedicoService,
    private menuBarService: MenubarService,
    private ubicacionService: UbicacionService,
    private localStorage: LocalStorageService,

  ) {
  }

  ngOnInit(): void {
    const keyParam = 'Usuarios';
    this.params = this.localStorage.getKey(keyParam);
    this.params = this.params ? JSON.parse(this.params) : null;
    if (this.params) {
      const regionales = this.params.data.find((item: any) => item.nombre == 'regional');
      if (regionales) {
        if (regionales?.valores.length == 1) {
          this.regionalSelected = this.regionalId = Number(regionales.valores[0].valor);
        }
        // else {
        this.getRegionales();
        // }
      }
      const centros = this.params.data.find((item: any) => item.nombre == 'centroMedico');
      if (this.regionalId > 0 && centros) {
        if (centros?.valores.length == 1) {
          this.centroMedicoId = Number(centros.valores[0].valor);
        }
        else {
          this.getCentrosMedicos();
        }
      }
    }

    this.getData(1, 10);
    this.changeStateMenu(true);
  }

  onChangeEstado() {
    this.getData(1, 10);
  }

  paginate($event: any) {
    this.getData($event.page + 1, 10);
  }

  getData(page: number, take: number) {
    const filter = {
      ubicacionId: this.regionalSelected,
      centroMedicoId: this.centroMedicoSelected,
      estado: this.estadoSelected,
      search: this.search,
      pageNumber: page,
      pageSize: take,
    };
    this.loadingGrid = true;
    this.consultorioUsuarioService.getPage(filter).subscribe((response) => {
      this.data = response;
      this.items = this.data.items;
      this.total = this.data.total;
      this.loadingGrid = false;
    });
  }

  delete() {
    this.confirmationService.confirm({
      message: `¿Desea eliminar el registro de ${this.dataForm.usuario?.nombres}?`,
      header: 'Confirmar Eliminación',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => {
        this.consultorioUsuarioService.delete(this.dataForm.id).subscribe((response) => {
          this.getData(1, 10);
          this.changeStateMenu(true);
          this.dataForm = undefined;
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Se borró correctamente el horario',
          });
          return response;
        });
      },
      rejectLabel: 'No',
      reject: () => { return; },
    });
  }

  onRowSelect() {
    this.showForm = false;
    this.changeStateMenu(false);
    this.dataForm = this.selectedItem;
  }

  onRowUnselect() {
    this.changeStateMenu(true);
  }

  changeStateMenu(value: boolean) {
    this.menuTable = [
      {
        label: 'Nuevo',
        icon: 'pi pi-fw pi-plus-circle',
        command: () => {
          this.openForm = true;
          this.dataForm = null;
        },
      },
    ];
    if (!value) {
      this.menuTable = [...this.menuTable,
      {
        label: 'Editar',
        icon: 'pi pi-fw pi-pencil',
        styleClass: 'commonButtons',
        command: () => {
          this.openForm = true;
        },
      },
      {
        label: 'Eliminar',
        icon: 'pi pi-fw pi-trash',
        styleClass: 'commonButtons',
        command: () => {
          this.delete();
        },
      },
      ];
    }
  }

  handleCloseForm($event: boolean) {
    this.openForm = $event;
    if ($event) {
      this.openForm = false;
      this.getData(1, 10);
    }
  }

  async getRegionales() {
    this.regionales = await lastValueFrom(this.ubicacionService.getAll({}));
    this.regionales = this.menuBarService.hideOptions(
      'regional',
      this.regionales,
      'id',
      this.params,
      null
    );
    this.regionalSelected = this.regionales[0].id;
    if (this.regionalSelected > 0) {
      this.onChangeRegional();
    }
  }

  async onChangeRegional() {
    this.centrosMedicos = [];
    this.centroMedicoSelected = null;
    this.getCentrosMedicos();
  }

  async getCentrosMedicos() {
    this.centrosMedicos = await lastValueFrom(this.centroMedicoService.getAll({ ubicacionRegionalId: this.regionalSelected }));
    this.centrosMedicos = this.menuBarService.hideOptions(
      'centroMedico',
      this.centrosMedicos,
      'id',
      this.params,
      null
    );
    this.centroMedicoSelected = this.centrosMedicos[0].id;
    if (this.centroMedicoSelected > 0) {
      this.centroMedico = this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected);
      this.onChangeCentroMedico();
    }
  }

  async onChangeCentroMedico() {
    this.getData(1, 10);
  }
}
