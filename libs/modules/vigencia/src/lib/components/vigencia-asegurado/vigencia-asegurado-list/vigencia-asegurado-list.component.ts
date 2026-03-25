import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AseguradosService } from '@pgr-cns/services/cita-medica';
import { CentroMedicoService, VigenciaService } from '@pgr-cns/services/vigencia';
import { LocalStorageService, SweetalertService, UbicacionService } from '@pgr-cns/shared/components';
import { MenuItem } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-vigencia-asegurado-list',
  templateUrl: './vigencia-asegurado-list.component.html',
  styleUrls: ['./vigencia-asegurado-list.component.scss']
})
export class VigenciaAseguradoListComponent implements OnInit {
  data: any;
  items: any[] = [];
  total = 0;
  rows = 20;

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

  params: any;

  regionalId: number = 0;
  centroMedicoId: number = 0;

  tipoBusqueda: number = 2;

  regional: any;
  centroMedico: any;
  ultimoAporte: any = [];

  constructor(
    private ubicacionService: UbicacionService,
    private router: Router,
    private aseguradosService: AseguradosService,
    private localStorage: LocalStorageService,
    private centroMedicoService: CentroMedicoService,
    private vigenciaService: VigenciaService,
    private sweetAlertService: SweetalertService,

  ) {
  }

  ngOnInit(): void {
    const keyParam = 'Vigencia del Asegurado';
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
    // this.changeStateMenu(true);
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
    this.getData($event.page + 1, 20);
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
      if (this.total == 0) {
        this.getUltimoAporte();
      }
    });

  }

  onRowSelect() {
    this.showForm = false;
    // this.changeStateMenu(false);
    this.dataForm = this.selectedItem;
    this.router.navigate([
      `/admin/vigencia/vigencia-asegurado/detalle-asegurado/${this.selectedItem.aseguradoId}`,
    ]);
  }

  onRowUnselect() {
  }

  async getUltimoAporte() {
    this.ultimoAporte = await lastValueFrom(this.vigenciaService.getPersonalSinAfiliacion(this.searchCI));
    if (this.ultimoAporte.length > 0) {
      this.router.navigate([
        `/admin/vigencia/vigencia-asegurado/detalle-asegurado/${this.searchCI}/true`,
      ]);
    } else {
      this.sweetAlertService.showMessageCallback(
        'Alerta',
        'No se encontró registros de Afiliación',
        'error',
        5000
      );
    }
  }
}
