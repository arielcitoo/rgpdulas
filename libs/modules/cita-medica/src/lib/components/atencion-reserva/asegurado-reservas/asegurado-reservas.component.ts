import { Component, ElementRef, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { ReservasService } from '@pgr-cns/services/cita-medica';
import { ConsultorioService } from '@pgr-cns/services/vigencia';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-asegurado-reservas',
  templateUrl: './asegurado-reservas.component.html',
  styleUrls: ['./asegurado-reservas.component.scss']
})
export class AseguradoReservasComponent implements OnInit {
  @Input() toggle = false;
  @Input() centroMedicoId = 0;
  @Output() onClosed = new EventEmitter();

  title = 'Programaciones';
  data: any;
  listReservas: any[] = [];
  search = '';
  selectedItem: any;
  loadingGrid = false;
  allConsultorios: any = [];
  date: Date[] = [];
  dateIni: Date = new Date();
  dateFin: Date = new Date();
  mostrarAlerta = false;

  constructor(
    private reservasService: ReservasService,
    private consultorioService: ConsultorioService,
    private el: ElementRef

  ) {

  }

  ngOnInit(): void {
    this.getDataDropdowns();
    this.listReservas = [];
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('toggle' in changes) {
      if (this.toggle) {
        this.listReservas = [];
        this.search = '';
        this.mostrarAlerta = false;;
        setTimeout(() => {
          const elemenForm = this.el.nativeElement.querySelectorAll(`.txtSearch`);
          if (elemenForm.length > 0) {
            elemenForm[0].focus();
          }
        }, 500);
      }
    }
  }

  getDataDropdowns() {
    forkJoin([
      this.consultorioService.getAllConsultorios({}),
    ]).subscribe((allResult: any) => {
      this.allConsultorios = allResult[0];
    });
  }

  async getData() {
    this.listReservas = [];
    this.mostrarAlerta = true;
    if (this.search != '') {
      this.listReservas = await lastValueFrom(this.reservasService.getListReservasByCentroMedico(
        { centroMedicoId: this.centroMedicoId, search: this.search }));
      if (this.listReservas.length > 0) {
        this.listReservas = this.listReservas.map((x: any) => {
          x.consultorio = this.getConsultorioDescripcion(x.consultorioHorario?.consultorioId)?.descripcion;;
          return x;
        });
      }
    }
  }

  close(type: boolean) {
    this.toggle = false;
    this.listReservas = [];
    this.onClosed.emit(type);
  }


  getConsultorioDescripcion(id: number) {
    const cons = this.allConsultorios.find((x: any) => x.id == id);
    return cons;
  }
}
