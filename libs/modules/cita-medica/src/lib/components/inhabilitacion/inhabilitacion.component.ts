/* eslint-disable @typescript-eslint/no-explicit-any */
import { Component, OnInit, ViewChild } from '@angular/core';
import { forkJoin, lastValueFrom } from 'rxjs';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { LocalStorageService, MenubarService, UbicacionService } from '@pgr-cns/shared/components';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { CentroMedicoService, ConsultorioService } from '@pgr-cns/services/vigencia';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { CentroMedico, Consultorio } from '@pgr-cns/models/vigencia';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { PaginationEvent, Ubicacion } from '@pgr-cns/shared/models';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { DataResponse, Inhabilitacion, Usuario } from '@pgr-cns/models/cita-medica';
import { MenuItem } from 'primeng/api';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { InhabilitacionService } from '@pgr-cns/services/cita-medica';
import { Table } from 'primeng/table';

@Component({
  selector: 'pgr-cns-inhabilitacion',
  templateUrl: './inhabilitacion.component.html',
  styleUrls: ['./inhabilitacion.component.scss']
})
export class InhabilitacionComponent implements OnInit {
  regionales: Ubicacion[] = [];
  regionalSelected!: number;
  centrosMedicos: CentroMedico[] = [];
  centrosMedicosCopy: CentroMedico[] = [];
  centroMedicoSelected!: number;
  regional: Ubicacion | undefined;
  centroMedico: CentroMedico | undefined;
  regionalId = 0;
  centroMedicoId = 0;
  allConsultorios: Consultorio[] = [];
  medicos: Usuario[] = [];

  data!: DataResponse;
  items: Inhabilitacion[] = [];
  total = 0;
  rows = 10;

  menuTable: MenuItem[] = [];
  search = '';
  selectedItem: Inhabilitacion | null = null;
  showForm = false;
  blockGrid = false;
  loadingGrid = false;
  openForm = false;
  dataForm: any;

  expandedRow: Inhabilitacion | null = null;

  @ViewChild('grid') grid!: Table;
  params: any;
  medicosList: Usuario[] = [];


  constructor(
    private ubicacionService: UbicacionService,
    private centroMedicoService: CentroMedicoService,
    private consultorioService: ConsultorioService,
    private inhabilitacionService: InhabilitacionService,
    private menuBarService: MenubarService,
    private localStorage: LocalStorageService,
  ) { }

  ngOnInit(): void {
    const keyParam = 'Inhabilitacion';
    this.params = this.localStorage.getKey(keyParam);
    this.params = this.params ? JSON.parse(this.params) : null;
    if (this.params) {
      const regionales = this.params.data.find((item: any) => item.nombre == 'regional');
      if (regionales) {
        if (regionales?.valores.length == 1) {
          this.regionalSelected = this.regionalId = Number(regionales.valores[0].valor);
        }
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
    this.changeStateMenu();
    this.getDataDropdowns();
  }

  getDataDropdowns() {
    forkJoin([
      this.consultorioService.getAllConsultorios({}),
      this.ubicacionService.getAll({})
    ]).subscribe((allResult: any) => {
      this.allConsultorios = allResult[0];
      this.regionales = allResult[1];
      this.getDataRegionales();
    });
  }

  async getDataRegionales() {
    this.regionales = this.menuBarService.hideOptions(
      'regional',
      this.regionales,
      'id',
      this.params,
      null
    );
    this.regionalSelected = this.regionales[0].id;
    if (this.regionalSelected > 0) {
      this.regional = this.regionales.find((x: any) => x.id == this.regionalSelected);
      this.onChangeRegional();
    }
  }


  async onChangeRegional() {
    this.centrosMedicos = this.centrosMedicosCopy = [];
    this.centroMedicoSelected = 0;
    this.regionalId = this.regionalSelected;
    this.changeStateMenu();
    this.getCentrosMedicos();
  }


  async getCentrosMedicos() {
    this.centrosMedicosCopy = this.centrosMedicos = await lastValueFrom(this.centroMedicoService.getAll({ ubicacionRegionalId: this.regionalSelected }));
    this.centrosMedicos = [{ id: 0, descripcion: 'TODOS' }, ...this.centrosMedicos];
    this.centrosMedicos = this.menuBarService.hideOptions(
      'centroMedico',
      this.centrosMedicos,
      'id',
      this.params,
      null
    );

    this.centroMedicoId = this.centroMedicoSelected = this.centrosMedicos[0].id;

    if (this.centroMedicoSelected > 0) {
      this.centroMedico = this.centrosMedicos.find((x: CentroMedico) => x.id == this.centroMedicoSelected);
    }
    this.onChangeCentroMedico();
  }

  onChangeCentroMedico() {
    this.centroMedicoId = this.centroMedicoSelected;
    this.centroMedico = this.centrosMedicos.find((x: CentroMedico) => x.id == this.centroMedicoSelected);
    this.getData(1, 10);
  }


  changeStateMenu() {
    if (this.regionalSelected > 0) {
      this.menuTable = [
        {
          label: 'Agregar',
          icon: 'pi pi-fw pi-plus-circle',
          styleClass: 'commonButtons',
          command: () => {
            this.dataForm = null;
            this.openForm = true;
          },
        },
      ];
    }
    if (this.selectedItem) {
      this.menuTable = [...this.menuTable,
      {
        label: 'Editar',
        icon: 'pi pi-fw pi-pencil',
        styleClass: 'commonButtons',
        command: () => {
          this.dataForm = this.selectedItem;
          this.openForm = true;
        },
      }];
    }
  }

  getData(page: number, take: number) {
    this.selectedItem = null;
    const data = { data: this.expandedRow };
    this.onRowUnselect(data);
    const filter = {
      regionalId: this.regionalSelected,
      centroMedicoId: this.centroMedicoSelected,
      search: this.search,
      pageNumber: page,
      pageSize: take,
    };
    this.loadingGrid = true;
    this.inhabilitacionService.getPageRegional(filter)
      .subscribe((response) => {
        this.data = response;
        this.items = this.data.items;
        this.total = this.data.total;
        this.loadingGrid = false;
        const ids = this.items.map((w: any) => { return w.id });
        this.getAllMedicos(ids);
      });
  }

  async getAllMedicos(ids: number[]) {
    const queryParams = ids.join(',');
    this.medicosList = await lastValueFrom(
      this.inhabilitacionService.getMedicosDetalle({ idsInhabilitacion: queryParams })
    );
  }


  onRowSelect() {
    this.medicos = [];
    if (this.centrosMedicos.length > 1) {
      if (this.expandedRow && this.expandedRow !== this.selectedItem) {
        this.grid.toggleRow(this.expandedRow);
      }
      this.grid.toggleRow(this.selectedItem);
      this.expandedRow = this.selectedItem;
      this.getMedicos(this.selectedItem);
    }

    this.changeStateMenu();
  }

  onRowUnselect(event: any) {
    const item = event.data;
    this.grid.toggleRow(item);
    this.expandedRow = null;
    this.changeStateMenu();
  }

  async getMedicos(item: Inhabilitacion | null) {
    this.medicos = await lastValueFrom(this.inhabilitacionService.getMedicos({ inhabilitacionId: item?.id }));
  }

  paginate($event: PaginationEvent) {
    this.getData($event.page + 1, 10);
  }

  handleCloseForm($event: boolean) {
    this.openForm = $event;
    if ($event) {
      this.openForm = false;
      this.getData(1, 10);
      this.changeStateMenu();
    }
  }

  getDescripcionCentros(inhabilitacion: Inhabilitacion) {
    const centros = this.centrosMedicosCopy.filter((x: CentroMedico) => inhabilitacion.idsCentroMedico?.some((sc: number) => sc == x.id));
    return centros;
  }

  getDescripcionMedicos(inhabilitacion: Inhabilitacion) {
    return this.medicosList
      .filter((medico: Usuario) => inhabilitacion.idsMedicoUsuario.includes(medico.id))
      .sort((a, b) => a.nombres.localeCompare(b.nombres));
  }

}
