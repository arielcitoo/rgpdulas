import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CentroMedicoService, VigenciaService } from '@pgr-cns/services/vigencia';
import { LocalStorageService, SweetalertService, UbicacionService } from '@pgr-cns/shared/components';
import { MenuItem } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-asegurado-list',
  templateUrl: './asegurado-list.component.html',
  styleUrls: ['./asegurado-list.component.scss']
})
export class AseguradoListComponent implements OnInit {
  data: any;
  items: any[] = [];
  total = 0;
  rows = 10;
  menuTable: MenuItem[] = [];
  search: string = '';
  selectedItem: any;
  showForm: boolean = false;
  blockGrid = false;
  loadingGrid = false;
  openForm: boolean = false;
  dataForm: any;
  date: Date = new Date();
  searchCI: string = '';
  searchComplemento: string = '';
  searchMatricula: string = '';
  searchDatos: string = '';
  searchDataAsegurado: string = '';
  searchNombres: string = '';
  searchPaterno: string = '';
  searchMaterno: string = '';
  params: any;
  regionalId: number = 0;
  centroMedicoId: number = 0;
  tipoBusquedaSelected: any = 0;
  regional: any;
  centroMedico: any;
  tipoBusqueda: number = 2;

  constructor(
    private ubicacionService: UbicacionService,
    private router: Router,
    private localStorage: LocalStorageService,
    private sweetAlertService: SweetalertService,
    private centroMedicoService: CentroMedicoService,
    private vigenciaService: VigenciaService,
  ) {
  }

  ngOnInit(): void {
    const keyParam = 'Adscripción de Consultorios';
    this.params = this.localStorage.getKey(keyParam);
    this.params = this.params ? JSON.parse(this.params) : null;
    if (this.params) {
      let regionales = this.params.data.find((item: any) => item.nombre == 'regional');
      if (regionales) {
        this.regionalId = Number(regionales.valores[0].valor);
      }
      let centros = this.params.data.find((item: any) => item.nombre == 'centroMedico');
      if (centros) {
        this.centroMedicoId = Number(centros.valores[0].valor);
      }
    }
    this.getDataVigencia();
  }

  async getDataVigencia() {
    this.regional = await lastValueFrom(this.ubicacionService.getById(this.regionalId));
    this.centroMedico = await lastValueFrom(this.centroMedicoService.getById(this.centroMedicoId));
  }

  changeTipoBusqueda(tipo: number) {
    this.tipoBusqueda = tipo;
  }

  buscar() {
    switch (this.tipoBusqueda) {
      case 1: this.search = this.searchCI; break;
      case 2: this.search = this.searchMatricula; break;
      case 6: this.search = this.searchDatos; break;
      default: this.search = ''; break;
    }
    this.getData(1, 20);
  }

  limpiar() {
    this.searchCI = this.searchMatricula = this.searchDatos = '';
    this.tipoBusqueda = 2;
  }


  buscarCarnet() {
    this.search = this.searchCI;
    this.tipoBusqueda = 1;
    this.getData(1, 20);
  }

  buscarMatricula() {
    this.search = this.searchMatricula;
    this.tipoBusqueda = 2;
    this.getData(1, 20);
  }

  buscarDatos() {
    this.search = this.searchDatos;
    this.tipoBusqueda = 3;
    this.getData(1, 20);
  }

  paginate($event: any) {
    this.getData($event.page + 1, 10);
  }

  getData(page: number, take: number) {
    let filter = {
      search: this.search,
      tipoBusqueda: this.tipoBusqueda,
      estadoAsegurado: 0,
      ubicacionRegionalId: 0,
      pageNumber: page,
      pageSize: take,
    };
    this.loadingGrid = true;
    this.vigenciaService.getGrupoFamiliar(filter).subscribe((response) => {
      this.items = response;
      this.total = response.length;
      this.loadingGrid = false;
    });

  }

  onRowSelect() {
    this.showForm = false;
    this.dataForm = this.selectedItem;
    this.router.navigate([
      `/admin/vigencia/adscripcion/asegurado-detail/${this.selectedItem.aseguradoId}`,
    ]);
  }

  onRowUnselect() {
    this.dataForm = null;
  }

  closeForm() {
    this.showForm = false;
    this.blockGrid = false;
  }

  handleCloseForm($event: boolean) {
    this.openForm = $event;
    if ($event) {
      this.openForm = false;
      this.getData(1, 10);
    }
  }

  onSelectCalendar(event: any) {
    if (this.data) {
      this.getData(1, 10);
    }
  }

  onCloseCalendar() {
    if (!this.date) {
      this.sweetAlertService.showMessageCallback(
        'Error',
        'Debe seleccionar una fecha correcta',
        'error',
        5000
      );
    }
  }
}
