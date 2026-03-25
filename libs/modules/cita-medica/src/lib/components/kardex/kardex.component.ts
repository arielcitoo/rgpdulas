import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { KardexService } from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { CentroMedicoService, ConsultorioService } from '@pgr-cns/services/vigencia';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { LocalStorageService, MenubarService, UbicacionService } from '@pgr-cns/shared/components';
import { MenuItem } from 'primeng/api';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-kardex',
  templateUrl: './kardex.component.html',
  styleUrls: ['./kardex.component.scss']
})
export class KardexComponent implements OnInit {
  regionalId = 0;
  centroMedicoId = 0;
  params: any;
  menuTable: MenuItem[] = [];

  loadingGrid = false;
  allConsultorios: any = [];

  ConsultorioMedicosCopy: any = [];
  ConsultorioMedicos: any = [];
  consultorioMedicoSelected: any;
  reservaAseguradoSelected: any;

  searchConsultorio = '';


  searchAsegurado = '';

  reservas: any = []

  // horasExtras: any = [];
  fichasAdicionales: any = [];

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

  constructor(
    private localStorage: LocalStorageService,
    private consultorioService: ConsultorioService,
    private pipe: DatePipe,
    private ubicacionService: UbicacionService,
    private centroMedicoService: CentroMedicoService,
    private menuBarService: MenubarService,
    private kardexService: KardexService,
  ) { }

  ngOnInit(): void {
    const keyParam = 'Prestamo Archivos';
    this.params = this.localStorage.getKey(keyParam);
    this.params = this.params ? JSON.parse(this.params) : null;
    if (this.params) {
      const regionales = this.params.data.find((item: any) => item.nombre == 'regional');
      if (regionales) {
        if (regionales?.valores.length == 1) {
          this.regionalSelected = this.regionalId = Number(regionales.valores[0].valor);
        }
        else {
          this.getRegionales();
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
    this.getDataParametros();
    this.getDataDropdowns();
  }

  async getDataParametros() {
    if (this.regionalId > 0) {
      this.regional = await lastValueFrom(this.ubicacionService.getById(this.regionalId));
    }
    if (this.centroMedicoId > 0) {
      this.centroMedico = await lastValueFrom(this.centroMedicoService.getById(this.centroMedicoId));
    }
  }

  getDataDropdowns() {
    forkJoin([
      this.consultorioService.getAllConsultorios({}),
      this.kardexService.getConsultorioMedicos({ centroMedicoId: this.centroMedicoId })
    ]).subscribe((allResult: any) => {
      this.allConsultorios = allResult[0];
      this.ConsultorioMedicos = allResult[1];
      this.ConsultorioMedicosCopy = this.ConsultorioMedicos = this.ConsultorioMedicos.map((x: any) => {
        const cons: string = this.getConsultorioDescripcion(x.consultorioId)?.descripcion;
        x.consultorio = cons;
        x.keyTable = `${x.consultorioId}-${x.medicoUsuarioId}`;
        return x;
      });
      this.ConsultorioMedicos.sort((a: any, b: any) => {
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
      this.ConsultorioMedicosCopy = this.ConsultorioMedicos;
    });
  }

  async getRegionales() {
    this.regionales = await lastValueFrom(this.ubicacionService.getAll({}));
    this.regionales = this.menuBarService.hideOptions(
      'regional',
      this.regionales,
      'id',
      this.params,
      null
    );
    this.regionalSelected = this.regionales[0].id;
    if (this.regionalSelected > 0) {
      this.onChangeRegional();
    }
  }


  async onChangeRegional() {
    this.centrosMedicos = [];
    this.centroMedicoSelected = null;
    this.getCentrosMedicos();
  }

  async getCentrosMedicos() {
    this.centrosMedicos = await lastValueFrom(this.centroMedicoService.getAll({ ubicacionRegionalId: this.regionalSelected }));
    this.centrosMedicos = this.menuBarService.hideOptions(
      'centroMedico',
      this.centrosMedicos,
      'id',
      this.params,
      null
    );
    this.centroMedicoSelected = this.centrosMedicos[0].id;
    if (this.centroMedicoSelected > 0) {
      this.centroMedico = this.centrosMedicos.find((x: any) => x.id == this.centroMedicoSelected);
      this.onChangeCentroMedico();
    }
  }


  async onChangeCentroMedico() {
    this.ConsultorioMedicos = await lastValueFrom(this.kardexService.getConsultorioMedicos({ centroMedicoId: this.centroMedicoSelected }));
    this.ConsultorioMedicosCopy = this.ConsultorioMedicos = this.ConsultorioMedicos.map((x: any) => {
      const cons: string = this.getConsultorioDescripcion(x.consultorioId)?.descripcion;
      x.consultorio = cons;
      x.keyTable = `${x.consultorioId}-${x.medicoUsuarioId}`;
      return x;
    });
    this.ConsultorioMedicos.sort((a: any, b: any) => {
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
    this.ConsultorioMedicosCopy = this.ConsultorioMedicos;
    this.consultorioMedicoSelected = null;
    this.asegurado = null;
    this.reservaAseguradoSelected = null;
  }

  getConsultorioDescripcion(id: number) {
    const cons = this.allConsultorios.find((x: any) => x.id == id);
    return cons;
  }

  filterConsultorios() {
    if (this.searchConsultorio != '') {
      const consHor = this.ConsultorioMedicosCopy.filter((x: any) =>
        `${x.consultorio}`.includes(this.searchConsultorio.toUpperCase())
        || `${x.nombres}`.includes(this.searchConsultorio.toUpperCase())
      );
      this.ConsultorioMedicos = consHor;
    }
    else {
      this.ConsultorioMedicos = this.ConsultorioMedicosCopy;
    }
  }

  onSelectConsultorio() {
    // this.getListaReservas();
  }
}
