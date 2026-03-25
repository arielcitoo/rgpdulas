import { Component, ElementRef, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { AseguradosService } from '@pgr-cns/services/cita-medica';

@Component({
  selector: 'pgr-cns-busqueda-asegurado',
  templateUrl: './busqueda-asegurado.component.html',
  styleUrls: ['./busqueda-asegurado.component.scss']
})
export class BusquedaAseguradoComponent implements OnInit {
  @Input() toggle: boolean = false;
  @Input() ubicacionRegionalId: number = 0;
  @Output() onClosed = new EventEmitter();
  @Output() onSelect = new EventEmitter();

  title: string = 'Busqueda de Asegurados';

  items: any[] = [];
  total = 0;
  rows = 20;

  selectedItem: any;
  showForm: boolean = false;
  blockGrid = false;
  loadingGrid = false;
  date: Date = new Date();

  search: string = '';
  searchCI: string = '';
  searchMatricula: string = '';
  searchComplemento: string = '';
  searchDataAsegurado: string = '';
  searchDatos: string = '';
  // searchPaterno: string = '';
  // searchMaterno: string = '';
  params: any;
  regionalId: number = 0;
  centroMedicoId: number = 0;
  tipoBusqueda: number = 2;
  tipoBusquedaSelected: any = 0;
  regional: any;
  centroMedico: any;

  constructor(
    private aseguradosService: AseguradosService,
    private el: ElementRef
  ) {
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        this.buildForm();
        setTimeout(() => {
          let elemenForm = this.el.nativeElement.querySelectorAll(`.matricula`);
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
    let filter = {
      search: this.search,
      tipoBusqueda: this.tipoBusqueda,
      estadoAsegurado: 0,
      ubicacionRegionalId: 0,
      pageNumber: page,
      pageSize: take,
    };
    this.loadingGrid = true;
    this.aseguradosService.getGrupoFamiliar(filter).subscribe((response) => {
      this.items = response;
      this.total = response.length;
      this.loadingGrid = false;
    });

  }

  onRowSelect() {
    this.showForm = false;
  }

  onRowUnselect() {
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
    this.onSelect.emit(this.selectedItem);
  }
}
