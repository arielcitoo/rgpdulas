import { DatePipe } from '@angular/common';
import { Component, ElementRef, OnInit } from '@angular/core';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { ConsultorioUsuarioService, KardexService, ReporteService } from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { CentroMedicoService, ConsultorioService } from '@pgr-cns/services/vigencia';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { LocalStorageService, UbicacionService } from '@pgr-cns/shared/components';
import { MenuItem } from 'primeng/api';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-panel-atencion',
  templateUrl: './panel-atencion.component.html',
  styleUrls: ['./panel-atencion.component.scss']
})
export class PanelAtencionComponent implements OnInit {
  regionalId = 0;
  centroMedicoId = 0;
  params: any;
  menuTable: MenuItem[] = [];

  loadingGrid = false;
  allConsultorios: any = [];

  consultorioMedicosCopy: any = [];
  consultorioMedicos: any = [];
  consultorioMedicoSelected: any;
  reservaAseguradoSelected: any;

  searchConsultorio = '';
  searchAsegurado = '';

  reservas: any = []

  openFormAseg = false;
  asignAsegurado: any;

  fechaReserva: Date = new Date();
  minDate: Date = new Date();
  dateDescription = this.pipe.transform(this.fechaReserva, 'EEEE d MMMM y');

  imageToShow: any;
  img = false;
  asegurado: any;
  consultorio: any;
  detalleEstadoAsegurado = '';
  regional: any;
  centroMedico: any;

  pdf: any;
  fullSideBar = false;
  fileBlob: any;

  regionales: any = [];
  regionalSelected: any;
  centrosMedicos: any = [];
  centroMedicoSelected: any;

  ultimoAporte: any = [];
  aportesAgrupados: any = [];
  alertaBoletaAsegurado = false;
  loadingBoleta = false;
  adscripcion: any;

  viewUserCreacion = false;
  dataNoAsegurado: any;
  horaNoAsegurado: any;
  selectNoAsegurado: any;

  consultoriosByUser: any = [];

  openFormFichaAdicional = false;
  openFormBusqueda = false;
  openFormRepro = false;
  openFormNuevaProgramacion = false;
  dataRepro: any;

  activeReprogramacion = false;
  openFormBusquedaRehabilitacion = false;
  dataBusquedaRehabilitacion: any;
  openFormNuevaProgramacionReha = false;
  openFormReprogramacionReha = false;

  constructor(
    private consultorioService: ConsultorioService,
    private pipe: DatePipe,
    private ubicacionService: UbicacionService,
    private centroMedicoService: CentroMedicoService,
    private kardexService: KardexService,
    private reporteService: ReporteService,
    private el: ElementRef,
    private consultorioUsuarioService: ConsultorioUsuarioService,
    private localStorage: LocalStorageService,
  ) { }

  ngOnInit(): void {
    this.getDataDropdowns();
  }
  loadMenuOption() {
    this.menuTable = [];
    if (this.consultorioMedicoSelected) {
      this.menuTable = [{
        label: 'Imprimir', icon: 'pi pi-fw pi-print', styleClass: 'commonButtons',
        command: () => {
          this.printReservas();
        },
      }, {
        label: 'Ficha Adicional', icon: 'pi pi-fw pi-plus-circle', styleClass: 'commonButtons',
        command: () => {
          this.openFormFichaAdicional = true;
        },
      }];
    }
    this.menuTable = [...this.menuTable, {
      label: 'Buscar', icon: 'pi pi-fw pi-search', styleClass: 'commonButtons',
      command: () => {
        if (this.consultorioMedicoSelected?.tipoConsultorioId == 6) {
          this.dataBusquedaRehabilitacion = {
            regional: this.regional?.descripcion,
            centroMedicoId: this.centroMedicoSelected,
            centroMedico: this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected)?.descripcion,
            consultorioId: this.consultorioMedicoSelected?.consultorioId,
            consultorio: this.consultorioMedicoSelected.consultorio,
            medicoUsuario: this.consultorioMedicoSelected?.nombres,
            medicoUsuarioId: this.consultorioMedicoSelected?.medicoUsuarioId
          };
          this.openFormBusquedaRehabilitacion = true;
        } else {
          this.openFormBusqueda = true;
        }
      }
    }];
    const cons = this.allConsultorios.find((x: any) => x.id == this.consultorioMedicoSelected?.consultorioId);
    // if (this.activeReprogramacion) {
      this.menuTable = [...this.menuTable, {
        label: 'Reprogramar', icon: 'pi pi-fw pi-clock', styleClass: 'commonButtons',
        command: () => {
          this.dataRepro = { ...this.consultorioMedicoSelected, fechaReserva: this.pipe.transform(this.fechaReserva, 'yyyy-MM-dd') };
          if (cons.tipoConsultorioId == 6) {
            this.openFormReprogramacionReha = true;
          }
          else {
            this.openFormRepro = true;
          }
        }
      }];
    // }
    if (cons?.tipoConsultorioId == 2 || cons?.tipoConsultorioId == 3 || cons?.tipoConsultorioId == 4 || cons?.tipoConsultorioId == 5) {
      this.menuTable = [...this.menuTable, {
        label: 'Nueva programación', icon: 'pi pi-fw pi-calendar-plus', styleClass: 'commonButtons',
        command: () => {
          const centro = this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected);
          this.dataRepro = { ...this.consultorioMedicoSelected, fechaReserva: this.pipe.transform(this.fechaReserva, 'yyyy-MM-dd'), nivelAtencionId: centro?.nivelAtencionId };
          this.openFormNuevaProgramacion = true;
        }
      },];
    }

    if (cons?.tipoConsultorioId == 6) {
      this.menuTable = [...this.menuTable, {
        label: 'Nueva programación', icon: 'pi pi-fw pi-calendar-plus', styleClass: 'commonButtons',
        command: () => {
          const centro = this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected);
          this.consultorioMedicoSelected.regional = this.regional?.descripcion || '';
          this.dataRepro = { ...this.consultorioMedicoSelected, fechaReserva: this.pipe.transform(this.fechaReserva, 'yyyy-MM-dd'), nivelAtencionId: centro?.nivelAtencionId };
          this.openFormNuevaProgramacionReha = true;
        }
      },];
    }
  }

  customFilter(value: any, filter: string): boolean {
    const filterValue = filter.toLowerCase();
    return value.consultorio.toLowerCase().includes(filterValue) ||
      value.nombres.toLowerCase().includes(filterValue);
  }

  getDataDropdowns() {
    forkJoin([
      this.consultorioService.getAllConsultorios({}),
      this.kardexService.getConsultorioMedicos({ centroMedicoId: this.centroMedicoId }),
      this.consultorioUsuarioService.getByUser(),
      this.ubicacionService.getAll({})
    ]).subscribe((allResult: any) => {
      this.allConsultorios = allResult[0];
      this.consultorioMedicos = allResult[1];
      this.consultoriosByUser = allResult[2];
      this.regionales = allResult[3];
      this.getDataRegionales();
    });
  }

  async getDataRegionales() {
    if (this.consultoriosByUser?.isAdmin == false) {
      this.regionales = this.regionales.filter((c: any) => this.consultoriosByUser.idsRegional.some((sc: number) => sc === Number(c.id)));
    }
    this.regionalSelected = this.regionales[0].id;
    if (this.regionalSelected > 0) {
      this.regional = this.regionales.find((x: any) => x.id == this.regionalSelected);
      this.onChangeRegional();
    }
  }

  async onChangeRegional() {
    this.centrosMedicos = [];
    this.centroMedicoSelected = null;
    this.regionalId = this.regionalSelected;
    this.getCentrosMedicos();
  }

  async getCentrosMedicos() {
    this.centrosMedicos = await lastValueFrom(this.centroMedicoService.getAll({ ubicacionRegionalId: this.regionalSelected }));
    if (this.consultoriosByUser?.isAdmin == false) {
      this.centrosMedicos = this.centrosMedicos.filter((c: any) => this.consultoriosByUser.idsCentros.some((sc: number) => sc === c.id));
    }
    this.centroMedicoId = this.centroMedicoSelected = this.centrosMedicos[0].id;
    if (this.centroMedicoSelected > 0) {
      this.centroMedico = this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected);
      this.onChangeCentroMedico();
    }
  }

  onChangeCentroMedico() {
    this.centroMedicoId = this.centroMedicoSelected;
    this.centroMedico = this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected);
    this.loadDataConsultorioMedicos();
  }

  async loadDataConsultorioMedicos() {
    this.consultorioMedicos = await lastValueFrom(this.kardexService.getConsultorioMedicos({ centroMedicoId: this.centroMedicoSelected }));
    if (this.consultoriosByUser?.isAdmin == false) {
      this.consultorioMedicos = this.consultorioMedicos.filter((c: any) => this.consultoriosByUser.idsConsultorio.some((sc: number) => sc === c.consultorioId));
    }
    this.consultorioMedicosCopy = this.consultorioMedicos = this.consultorioMedicos.map((x: any) => {
      const cons: any = this.getConsultorioDescripcion(x.consultorioId);
      x.consultorio = cons.descripcion;
      x.tipoConsultorioId = cons.tipoConsultorioId;
      x.keyTable = `${x.consultorioId}-${x.medicoUsuarioId}`;
      x.search = `${x.consultorio}-${x.nombres}`;
      return x;
    });
    this.consultorioMedicos.sort((a: any, b: any) => {
      const consultorioA = isNaN(a.consultorio) ? a.consultorio : parseInt(a.consultorio);
      const consultorioB = isNaN(b.consultorio) ? b.consultorio : parseInt(b.consultorio);
      if (consultorioA < consultorioB) {
        return -1;
      }
      if (consultorioA > consultorioB) {
        return 1;
      }
      return 0;
    });
    this.consultorioMedicosCopy = this.consultorioMedicos;
    this.consultorioMedicoSelected = null;
    this.asegurado = null;
    this.reservaAseguradoSelected = null;
    if (this.consultorioMedicosCopy.length > 0) {
      this.params = this.localStorage.getKey('consultorio-selected');
      this.params = this.params ? JSON.parse(this.params) : null;
      if (this.params) {
        const cons = this.consultorioMedicos.find((x: any) => x.consultorioId == this.params.consultorioId);
        if (cons) {
          this.consultorioMedicoSelected = this.params;
        }
      } else {
        this.consultorioMedicoSelected = this.consultorioMedicosCopy[0];
        this.localStorage.removeKey('consultorio-selected');
        this.localStorage.setKey('consultorio-selected', JSON.stringify(this.consultorioMedicoSelected));
      }

      this.loadMenuOption();
    }
  }

  getConsultorioDescripcion(id: number) {
    const cons = this.allConsultorios.find((x: any) => x.id == id);
    return cons;
  }

  filterConsultorios() {
    if (this.searchConsultorio != '') {
      const consHor = this.consultorioMedicosCopy.filter((x: any) =>
        `${x.consultorio}`.includes(this.searchConsultorio.toUpperCase())
        || `${x.nombres}`.includes(this.searchConsultorio.toUpperCase())
      );
      this.consultorioMedicos = consHor;
    }
    else {
      this.consultorioMedicos = this.consultorioMedicosCopy;
    }
  }

  onSelectConsultorio() {
    this.localStorage.removeKey('consultorio-selected');
    this.localStorage.setKey('consultorio-selected', JSON.stringify(this.consultorioMedicoSelected));
    this.loadMenuOption();
  }

  selectDate() {
    this.dateDescription = this.pipe.transform(this.fechaReserva, 'EEEE d MMMM y');
  }

  addDay(cant: number) {
    if (cant == 0) {
      this.fechaReserva = new Date();
    } else {
      this.fechaReserva = new Date(this.fechaReserva.setDate(this.fechaReserva.getDate() + cant));
    }
    this.dateDescription = this.pipe.transform(this.fechaReserva, 'EEEE d MMMM y');
    const elemenForm = this.el.nativeElement.querySelector(`#inputFechaReserva`);
    elemenForm.value = (this.pipe.transform(this.fechaReserva, 'dd-MM-yyyy'));
  }

  async printReservas() {
    const fecha: any = this.pipe.transform(this.fechaReserva, 'yyyy-MM-dd');
    const blob = await this.reporteService
      .printReservasEnfermeria(fecha, this.regional.descripcion, this.centroMedico, this.consultorioMedicoSelected);
    if (blob) {
      this.fileBlob = blob;
      this.pdf = {
        url: URL.createObjectURL(this.fileBlob),
        blob: this.fileBlob,
      };
      this.fullSideBar = true;
    }
  }

  handleCloseForm($event: boolean) {
    this.openFormFichaAdicional = $event;
    if ($event) {
      this.openFormFichaAdicional = false;
    }
  }

  handleCloseBusquedaReservas($event: boolean) {
    this.openFormBusqueda = $event;
    if ($event) {
      this.openFormBusqueda = false;
    }
  }

  handleCloseReprogramacion($event: boolean) {
    this.openFormRepro = $event;
    if ($event) {
      this.openFormRepro = false;
      this.addDay(0);
    }
  }

  handleCloseNuevaProgramacion($event: boolean) {
    this.openFormNuevaProgramacion = $event;
    if ($event) {
      this.openFormNuevaProgramacion = false;
      this.addDay(0);
    }
  }

  handleActiveReprogramacion($event: boolean) {
    this.activeReprogramacion = $event;
    this.loadMenuOption();
  }


  handleCloseBusquedaReservasRehabilitacion($event: boolean) {
    this.openFormBusquedaRehabilitacion = $event;
    if ($event) {
      this.openFormBusquedaRehabilitacion = false;
      this.addDay(0);
    }
  }
  handleCloseNuevaProgramacionRehabilitacion($event: boolean) {
    this.openFormNuevaProgramacionReha = $event;
    if ($event) {
      this.openFormNuevaProgramacionReha = false;
      this.addDay(0);
    }
  }

  handleCloseReprogramacionRehabilitacion($event: boolean) {
    this.openFormReprogramacionReha = $event;
    if ($event) {
      this.openFormReprogramacionReha = false;
      this.addDay(0);
    }
  }
}
