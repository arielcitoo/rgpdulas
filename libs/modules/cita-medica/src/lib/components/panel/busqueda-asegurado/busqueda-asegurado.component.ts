import { Component, ElementRef, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { VigenciaService } from '@pgr-cns/services/vigencia';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'pgr-cns-busqueda-asegurado',
  templateUrl: './busqueda-asegurado.component.html',
  styleUrls: ['./busqueda-asegurado.component.scss']
})
export class BusquedaAseguradoComponent implements OnInit {
  @Input() toggle = false;
  @Input() ubicacionRegionalId = 0;
  @Output() onClosed = new EventEmitter();
  @Output() onSelect = new EventEmitter();
  @Output() onRegisterNoAsegurado = new EventEmitter();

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
  params: any;
  regionalId = 0;
  centroMedicoId = 0;
  tipoBusqueda = 2;
  tipoBusquedaSelected: any = 0;
  regional: any;
  centroMedico: any;

  isNuevo = false;


  openFormNoAsegurado = false;
  dataFormNoAsegurado: any;
  private clickTimeout: NodeJS.Timeout | null = null;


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

  onRowUnselect() {
    return;
  }

  onRowDoubleClickAlternative(item: unknown) {
    this.selectedItem = item;
    (this.selectedItem as any).isNuevo = this.isNuevo;
    this.showForm = false;
    this.onSelect.emit(this.selectedItem);
  }

  close(type: boolean) {
    this.toggle = false;
    this.buildForm();
    this.onClosed.emit(type);
  }

  closeForm() {
    this.showForm = false;
    this.blockGrid = false;
  }

  asignarAsegurado() {
    this.selectedItem.isNuevo = this.isNuevo;
    this.onSelect.emit(this.selectedItem);
  }

  registroNoAsegurado() {
    this.openFormNoAsegurado = true;
  }

  handleCloseForm($event: boolean) {
    this.openFormNoAsegurado = $event;
    if ($event) {
      this.openFormNoAsegurado = false;
    }
  }

  handleCloseSucces($event: any) {
    this.openFormNoAsegurado = false;
    this.dataFormNoAsegurado = $event;
    if ($event?.noAseguradoId > 0) {
      this.toggle = false;
      this.buildForm();
      this.registerNoAsegurado($event);
    }
  }

  registerNoAsegurado(noAseg: any) {
    this.onRegisterNoAsegurado.emit(noAseg);
  }
}
