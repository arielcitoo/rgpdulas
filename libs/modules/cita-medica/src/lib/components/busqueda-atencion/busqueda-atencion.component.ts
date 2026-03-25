import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AseguradosService, ReporteService, ReservasService } from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { CentroMedicoService, ConsultorioService } from '@pgr-cns/services/vigencia';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { LocalStorageService, MenubarService, UbicacionService } from '@pgr-cns/shared/components';
import { MenuItem, MessageService, ConfirmationService } from 'primeng/api';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-busqueda-atencion',
  templateUrl: './busqueda-atencion.component.html',
  styleUrls: ['./busqueda-atencion.component.scss']
})
export class BusquedaAtencionComponent implements OnInit {
  data: any;
  items: any[] = [];
  total = 0;
  rows = 10;
  menuTable: MenuItem[] = [];
  search = '';
  selectedItem: any;
  showForm = false;
  blockGrid = false;
  loadingGrid = false;
  regional: any;
  regionalId = 0;
  centrosMedicos: any = [];
  centroMedicoSelected: any;
  openForm = false;
  dataForm: any;
  params: any;
  allConsultorios: any = [];
  date: Date[] = [];
  dateIni: Date = new Date();
  dateFin: Date = new Date();
  empresas: any = [];
  empresaSelected: any;

  pdf: any;
  fullSideBar = false;
  fileBlob: any;

  typeSearch: any[] = [
    { value: 'paciente', label: 'Paciente' },
    { value: 'empresa', label: 'Empresa' },

  ];
  searchType = 'paciente';

  constructor(
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private ubicacionService: UbicacionService,
    private centroMedicoService: CentroMedicoService,
    private consultorioService: ConsultorioService,
    private localStorage: LocalStorageService,
    private menuBarService: MenubarService,
    private datePipe: DatePipe,
    private reservasService: ReservasService,
    private aseguradosService: AseguradosService,
    private reporteService: ReporteService,
  ) {
  }

  ngOnInit(): void {
    const date1 = new Date();
    this.dateIni = date1;
    this.dateFin = date1;
    this.getDataDropdowns();
    const keyParam = 'Detalle de Atenciones';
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
    this.changeStateMenu(true);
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
      if (this.searchType === 'empresa') {
        this.getEmpresas();
      } else {
        this.getData(1, 10);
      }
    }
  }

  async getEmpresas() {
    this.empresas = await lastValueFrom(this.aseguradosService.getEmpresasByCentroMedico(
      {
        centroMedicoId: this.centroMedicoSelected,
        fechaInicio: this.datePipe.transform(this.dateIni, 'yyyy-MM-dd'),
        fechaFin: this.datePipe.transform(this.dateFin, 'yyyy-MM-dd'),
      }
    ));
    if (this.empresas.length > 0) {
      this.empresas = [{ nroPatronal: '', razonSocial: 'TODOS' }, ...this.empresas];
    }

    const empresaSelected = this.empresas.find((x: any) => x.nroPatronal === this.empresaSelected);
    if (empresaSelected) {
      this.empresaSelected = empresaSelected.nroPatronal;
    } else {
      this.empresaSelected = null;
    }
    this.getData(1, 10);
  }

  onChangeCentroMedico() {
    if (this.searchType === 'empresa') {
      this.getEmpresas();
    } else {
      this.getData(1, 10);
    }
  }

  onChangeTypeSearch() {
    if (this.searchType === 'empresa') {
      this.getEmpresas();
    } else {
      this.getData(1, 10);
    }
  }

  onChangeEmpresa() {
    this.getData(1, 10);
  }

  paginate($event: any) {
    this.getData($event.page + 1, 10);
  }

  getData(page: number, take: number) {
    this.data = null;
    this.items = [];
    this.total = 0;
    if (this.centroMedicoSelected > 0) {
      const filter = {
        centroMedicoId: this.centroMedicoSelected == undefined ||
          this.centroMedicoSelected == null ? 0 : this.centroMedicoSelected,
        search: this.search,
        fechaInicio: this.datePipe.transform(this.dateIni, 'yyyy-MM-dd'),
        fechaFin: this.datePipe.transform(this.dateFin, 'yyyy-MM-dd'),
        typeSearch: this.searchType,
        nroPatronal: this.empresaSelected,
        pageNumber: page,
        pageSize: take,
      };
      this.loadingGrid = true;
      this.reservasService.getReservasByCentroMedico(filter).subscribe((response: any) => {
        this.data = response;
        this.items = this.data.items;
        this.total = this.data.total;
        this.loadingGrid = false;
      });
    }
  }

  delete() {
    this.confirmationService.confirm({
      message: `¿Desea eliminar ${this.dataForm.descripcion}?`,
      header: 'Confirmar Eliminación',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Si',
      accept: () => {
        this.consultorioService
          .delete(this.dataForm.id)
          .subscribe((response: any) => {
            this.getData(1, 10);
            this.changeStateMenu(true);
            this.dataForm = undefined;
            this.messageService.add({
              severity: 'success',
              summary: 'Éxito',
              detail: 'Se borró correctamente el consultorio',
            });
            return response;
          });
      },
      rejectLabel: 'No',
      reject: () => {
        //
      },
    });
  }

  onRowSelect(event: any) {
    this.showForm = false;
    this.changeStateMenu(false);
    this.dataForm = event.data;
  }

  onRowUnselect(event: any) {
    this.changeStateMenu(true);
  }

  closeForm() {
    this.showForm = false;
    this.blockGrid = false;
  }

  changeStateMenu(value: boolean) {
    this.menuTable = [
      {
        label: 'Imprimir',
        icon: 'pi pi-fw pi-print',
        styleClass: 'commonButtons',
        command: () => {
          this.print();
        },
      },
    ];
  }

  handleCloseForm($event: boolean) {
    this.openForm = $event;
    if ($event) {
      this.openForm = false;
      this.getData(1, 10);
    }
  }

  print() {
    const filter = {
      centroMedicoId: this.centroMedicoSelected == undefined ||
        this.centroMedicoSelected == null ? 0 : this.centroMedicoSelected,
      search: this.search,
      fechaInicio: this.datePipe.transform(this.dateIni, 'yyyy-MM-dd'),
      fechaFin: this.datePipe.transform(this.dateFin, 'yyyy-MM-dd'),
      typeSearch: this.searchType,
      nroPatronal: this.empresaSelected,
    };
    this.reservasService.getReservasByCentroMedicoList(filter).subscribe((response: any) => {
      this.generatePDF(response);
    });
  }

  async generatePDF(data: any) {
    const dataReport = data.map((item: any) => {
      return {
        numero: item.numero,
        paciente: `${item.asegurado?.nombres} ${item.asegurado?.paterno} ${item.asegurado?.materno}`,
        documentoIdentidad: item.asegurado?.documentoIdentidad,
        matriculaTitular: item.datosAsegurado?.matriculaTitular,
        matricula: item.asegurado?.matricula,
        codigo: item.datosAsegurado?.codigo,
        ubicacion: item.datosAsegurado?.ubicacion,
        consultorio: this.getConsultorioDescripcion(item.consultorioHorario?.consultorioId)?.descripcion,
        medico: item.consultorioHorario?.medicoUsuario?.nombres,
        fechaReserva: item.estadoReservaId === 3 ? this.datePipe.transform(item.fechaHoraAtencion, 'yyyy-MM-dd hh:mm a') : this.datePipe.transform(item.fechaReserva, 'yyyy-MM-dd'),
        estadoReserva: item.estadoReserva.descripcion,
        noAseguradoId: item.noAseguradoId ?? 0
      };
    });

    const regional = this.regional.descripcion;
    const centroMedico = this.centrosMedicos.find((x: any) => x.id === this.centroMedicoSelected)?.descripcion || '';
    const empresa = this.searchType === 'empresa' ? this.empresas.find((x: any) => x.nroPatronal === this.empresaSelected)?.razonSocial || '' : '';
    const fechas = this.datePipe.transform(this.dateIni, 'yyyy-MM-dd') + ' - ' + this.datePipe.transform(this.dateFin, 'yyyy-MM-dd');

    const dataFooter = {
      valorAtendidos: data.filter((x: any) => x.estadoReservaId === 3).length,
      valorSinAsistencia: data.filter((x: any) => x.estadoReservaId === 4).length,
      valorProgramados: data.filter((x: any) => x.estadoReservaId !== 3 && x.estadoReservaId !== 4).length
    };
    const blob = await this.reporteService
      .printDetalleAtencionesJSPDF(regional, centroMedico, fechas, empresa, dataReport, dataFooter);
    if (blob) {
      this.fileBlob = blob;
      this.pdf = {
        url: URL.createObjectURL(this.fileBlob),
        blob: this.fileBlob,
      };
      this.fullSideBar = true;
    }
  }

  getConsultorioDescripcion(id: number) {
    const cons = this.allConsultorios.find((x: any) => x.id == id);
    return cons;
  }

  onSelectCalendar() {
    if (this.searchType === 'empresa') {
      this.getEmpresas();
    } else {
      this.getData(1, 10);
    }
  }

  onCloseCalendar() {
    if (this.searchType === 'empresa') {
      this.getEmpresas();
    } else {
      this.getData(1, 10);
    }
  }

  changeColor($event: any) {
    //
  }

  async generateCertificado(data: any, generateMedico?: boolean) {
    const centro = this.centrosMedicos.find((x: any) => x.id === this.centroMedicoSelected);
    const dataRepo = {
      asegurado: data.asegurado.nombres + ' ' + (data.asegurado.paterno ?? '') + ' ' + data.asegurado.materno,
      documentoIdentidad: data.asegurado.documentoIdentidad,
      fecha: this.datePipe.transform(data.fechaReserva, 'dd/MM/yyyy'),
      horaAsignacion: this.datePipe.transform(data.fechaCreacion, 'dd/MM/yyyy hh:mm a'),
      horaAtencion: this.datePipe.transform(data.fechaHoraAtencion, 'dd/MM/yyyy hh:mm a'),
      centroMedico: centro,
      medicoTratante: data.consultorioHorario?.medicoUsuario?.nombres,
    };
    const blob = await this.reporteService.generarJustificativoMedico(dataRepo, generateMedico);
    if (blob) {
      this.fileBlob = blob;
      this.pdf = {
        url: URL.createObjectURL(this.fileBlob),
        blob: this.fileBlob,
      };
      this.fullSideBar = true;
    }
  }
}
