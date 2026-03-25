import { Component, ElementRef, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { VigenciaService } from '@pgr-cns/services/vigencia';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'pgr-cns-search-asegurado',
  templateUrl: './search-asegurado.component.html',
  styleUrls: ['./search-asegurado.component.scss']
})
export class SearchAseguradoComponent implements OnInit {
  @Input() toggle = false;
  @Output() onSelect = new EventEmitter();

  title = 'Busqueda de Asegurados';

  items: any[] = [];
  total = 0;
  rows = 20;

  selectedItem: any;
  showForm = false;
  blockGrid = false;
  loadingGrid = false;
  date: Date = new Date();

  search = '';
  searchCI = '';
  searchMatricula = '';
  searchComplemento = '';
  searchDataAsegurado = '';
  searchDatos = '';

  tipoBusqueda = 2;
  isNuevo = false;

  campoActivo = '';

  constructor(
    private vigenciaService: VigenciaService,
    private messageService: MessageService,
    private el: ElementRef
  ) {
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        this.buildForm();
        setTimeout(() => {
          const elemenForm = this.el.nativeElement.querySelectorAll(`.matricula`);
          if (elemenForm.length > 0) {
            elemenForm[0].focus();
          }
        }, 500);
      }
    }
  }

  ngOnInit(): void {
    this.buildForm();
  }

  buildForm() {
    this.isNuevo = false;
    this.items = [];
    this.total = 0;
    this.rows = 20;
    this.selectedItem = null;
    this.searchMatricula = this.searchCI = this.searchDatos = '';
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

  buscarPorCampoActivo() {
    switch (this.campoActivo) {
      case 'matricula':
        this.buscarMatricula();
        break;
      case 'ci':
        this.buscarCarnet();
        break;
      case 'datos':
        this.buscarDatos();
        break;
      default:
        if (this.searchMatricula) {
          this.buscarMatricula();
          this.searchCI = '';
          this.searchDatos = '';
        } else if (this.searchCI) {
          this.buscarCarnet();
          this.searchMatricula = '';
          this.searchDatos = '';
        } else if (this.searchDatos) {
          this.buscarDatos();
          this.searchMatricula = '';
          this.searchCI = '';
        }
        break;
    }
  }

  paginate($event: any) {
    this.getData($event.page + 1, 20);
  }

  getData(page: number, take: number) {
    const filter = {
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
        this.messageService.add({
          severity: 'warn',
          summary: 'Alerta',
          detail: 'No se encontraron registros.',
        });
      }
    });

  }

  onRowSelect() {
    this.showForm = false;
  }

  onRowDoubleClickAlternative(item: unknown) {
    this.selectedItem = item;
    (this.selectedItem as any).isNuevo = this.isNuevo;
    this.showForm = false;
    this.onSelect.emit(this.selectedItem);
  }

  onRowUnselect() {
    return;
  }

  asignarAsegurado() {
    this.selectedItem.isNuevo = this.isNuevo;
    this.onSelect.emit(this.selectedItem);
  }
}
