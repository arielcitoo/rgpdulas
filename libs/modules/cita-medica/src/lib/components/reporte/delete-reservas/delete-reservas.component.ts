import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { ConsultorioHorarioService, ReportesCitasMedicasService } from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { CentroMedicoService, ConsultorioService } from '@pgr-cns/services/vigencia';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { LocalStorageService, MenubarService, UbicacionService } from '@pgr-cns/shared/components';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-delete-reservas',
  templateUrl: './delete-reservas.component.html',
  styleUrls: ['./delete-reservas.component.scss']
})
export class DeleteReservasComponent implements OnInit {
  data: any;
  items: any[] = [];
  total = 0;
  rows = 10;
  showForm = false;
  blockGrid = false;
  loadingGrid = false;
  regional: any;
  regionalId = 0;
  centrosMedicos: any = [];
  centroMedicoSelected: any;
  consultorios: any;
  consultorioSelected: any = [];
  tiposReserva: any = [
    { label: 'TODOS', value: null },
    { label: 'Normal', value: 2 },
    { label: 'Reconsulta', value: 3 },
    { label: 'Adicional', value: 9 },
    { value: 4, label: 'Por Transferencia' },
    { value: 10, label: 'Por Alta de Internación' },
    { value: 11, label: 'Por Control' },
    { value: 12, label: 'Programacion Salud' },
  ];
  tipoReservaSelected = null;
  params: any;
  dateIni: Date = new Date();
  dateFin: Date = new Date();
  search = '';
  totalRecords: any;
  allConsultorios: any = [];
  selectedItem: any;


  constructor(
    private ubicacionService: UbicacionService,
    private centroMedicoService: CentroMedicoService,
    private consultorioHorarioService: ConsultorioHorarioService,
    private consultorioService: ConsultorioService,
    private localStorage: LocalStorageService,
    private menuBarService: MenubarService,
    private datePipe: DatePipe,
    private reportesCitasMedicas: ReportesCitasMedicasService,

  ) { }

  ngOnInit() {
    this.getDataDropdowns();
    const date1 = new Date();
    const date2 = new Date();
    date2.setDate(date1.getDate() - 30);
    this.dateIni = date2;
    this.dateFin = date1;
    // this.getDataDropdowns();
    const keyParam = 'Reservas Eliminadas';
    this.params = this.localStorage.getKey(keyParam);
    this.params = this.params ? JSON.parse(this.params) : null;
    if (this.params) {
      const regionales = this.params.data.find(
        (item: any) => item.nombre == 'regional'
      );
      if (regionales) {
        this.regionalId = Number(regionales.valores[0].valor);
        this.getRegional();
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

  async getRegional() {
    this.regional = await lastValueFrom(this.ubicacionService.getById(this.regionalId));
    if (this.regional) {
      this.getCentrosMedicos();
    }
  }

  async getCentrosMedicos() {
    this.centrosMedicos = await lastValueFrom(this.centroMedicoService.getAll({ ubicacionRegionalId: this.regional?.id }));
    this.centrosMedicos = this.menuBarService.hideOptions(
      'centroMedico',
      this.centrosMedicos,
      'id',
      this.params,
      null
    );
    this.centroMedicoSelected = this.centrosMedicos.length > 1 ? 0 : this.centrosMedicos[0].id;
    if (this.centroMedicoSelected > 0) {
      this.getConsultorios();
    }
  }

  onChangeCentroMedico() {
    // this.consultorios = this.medicos = [];
    this.getConsultorios();
  }

  async getConsultorios() {
    const consultorioHorariosByCentroMedico = await lastValueFrom(this.consultorioHorarioService.
      getByCentroMedico({ centroMedicoId: this.centroMedicoSelected }));

    if (consultorioHorariosByCentroMedico.length > 0) {
      const idsConsultorios = consultorioHorariosByCentroMedico.map((x: any) => { return x.consultorioId });
      this.consultorios = await lastValueFrom(
        this.consultorioService.getByIds({ ids: idsConsultorios }));
      if (this.consultorios.length > 0) {
        this.consultorios = [{ id: 0, descripcion: 'TODOS' }, ...this.consultorios];
        this.consultorioSelected = 0;
        this.getData(1, 10);
      }
      // this.consultorioSelected = this.consultorios.length > 0 ? this.consultorios[0].id : 0;
      // if (this.consultorioSelected > 0) {
      //   this.getConsultorioHorarios();
      // }
    }
  }

  onChangeConsultorio() {
    this.getData(1, 10);
  }

  onSelectCalendar() {
    this.getData(1, 10);
  }

  onCloseCalendar() {
    this.getData(1, 10);
  }

  onRowSelect(event: any) {
    this.showForm = false;
    // this.changeStateMenu(false);
    // this.dataForm = event.data;
  }

  onRowUnselect(event: any) {
    // this.changeStateMenu(true);
  }


  getData(page: number, take: number) {
    if (this.centroMedicoSelected > 0) {
      const filter: any = {
        regionalId: this.regional?.id,
        centroMedicoId: this.centroMedicoSelected,
        search: this.search,
        fechaInicio: this.datePipe.transform(this.dateIni, 'yyyy-MM-dd'),
        fechaFin: this.datePipe.transform(this.dateFin, 'yyyy-MM-dd'),
        pageNumber: page,
        pageSize: take,
      };
      if (this.tipoReservaSelected && this.tipoReservaSelected > 0) {
        filter.tipoReserva = this.tipoReservaSelected;
      }
      if (this.consultorioSelected && this.consultorioSelected > 0) {
        filter.consultorioId = this.consultorioSelected;
      }

      this.loadingGrid = true;
      this.reportesCitasMedicas.getReservasDelete(filter).subscribe((response: any) => {
        this.data = response;
        this.items = this.data.items;
        this.total = this.data.total;
        this.loadingGrid = false;
      });
    }
  }


  paginate($event: any) {
    this.getData($event.page + 1, 10);
  }


  getConsultorioDescripcion(id: number) {
    const cons = this.allConsultorios.find((x: any) => x.id == id);
    return cons;
  }

  getTipoReserva(tipoReserva: number) {
    switch (tipoReserva) {
      case 1: return "";
      case 2: return "Vigencia";
      case 3: return "Reconsulta";
      case 4: return "Transferencia";
      case 5: return "Transferencia AVC-08";
      case 6: return "Reprogramación";
      case 7: return "Referencia";
      case 8: return "Traspaso";
      case 9: return "Adicional";
      case 10: return "Por Control";
      case 11: return "Por Internación";
      case 12: return "Programacion Salud";
      default: return "";
    }
  }
}
