import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AdscripcionService, CentroMedicoService, ConsultorioService, VigenciaService } from '@pgr-cns/services/vigencia';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { LocalStorageService, UbicacionService } from '@pgr-cns/shared/components';
import { MenuItem } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-asegurado-detail',
  templateUrl: './asegurado-detail.component.html',
  styleUrls: ['./asegurado-detail.component.scss']
})
export class AseguradoDetailComponent implements OnInit {
  aseguradoId = 0;
  isCitaMedica = 0;
  asegurado: any;
  consultorio: any;
  items: MenuItem[] = [];
  menuTable: MenuItem[] = [];
  imageToShow: any;
  img = false;
  openForm = false;
  dataForm: any;
  params: any;
  regionalId = 0;
  centroMedicoId = 0;
  tipoReserva = 1;
  openFormAsegCons = false;
  dataFormAsegCons: any;
  openFormAsegRef = false;
  dataFormAsegRef: any;
  regional: any;
  centroMedico: any;

  ci = '';
  externo = false;
  isCesantia = false;
  detalleEstadoAsegurado = '';
  ultimoAporte: any = [];
  aportesAgrupados: any = [];
  alertaBoletaAsegurado = false;
  loadingBoleta = false;
  adscripcion: any;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private vigenciaService: VigenciaService,
    private sanitizer: DomSanitizer,
    private localStorage: LocalStorageService,
    private consultorioService: ConsultorioService,
    private datePipe: DatePipe,
    private ubicacionService: UbicacionService,
    private centroMedicoService: CentroMedicoService,
    private adscripcionService: AdscripcionService
  ) { }

  ngOnInit(): void {
    const keyParam = 'Adscripción de Consultorios';
    this.params = this.localStorage.getKey(keyParam);
    this.params = this.params ? JSON.parse(this.params) : null;
    if (this.params) {
      const regionales = this.params.data.find((item: any) => item.nombre == 'regional');
      if (regionales) {
        this.regionalId = Number(regionales.valores[0].valor);
      }
      const centros = this.params.data.find((item: any) => item.nombre == 'centroMedico');
      if (centros) {
        this.centroMedicoId = Number(centros.valores[0].valor);
      }
    }
    this.route.params.subscribe((routeParams) => {
      if (routeParams.aseguradoId) {
        this.aseguradoId = routeParams.aseguradoId;
        this.getData();
      }
      if (routeParams.ci) {
        this.aseguradoId = 0;
        this.ci = routeParams.ci;
        this.externo = routeParams.externo ? routeParams.externo : false;
        if (this.externo) {
          this.getDataExterno()
        }
      }
      this.getDataVigencia();
    });
  }

  async getData() {
    this.ultimoAporte = [];
    this.aportesAgrupados = [];
    this.alertaBoletaAsegurado = false;
    this.asegurado = await lastValueFrom(this.vigenciaService.getEstadoMora({ aseguradoId: this.aseguradoId }));
    if (this.asegurado) {
      if (this.asegurado.parametroEstadoId == 2) {
        const fechaCesantia: Date = new Date(Date.parse(this.asegurado.fechaFinLaboral));
        fechaCesantia.setDate(fechaCesantia.getDate() + 60);
        const fecha = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
        const fechaActual = new Date(Date.parse(`${fecha} 00:00`));
        if (fechaCesantia >= fechaActual) {
          this.detalleEstadoAsegurado = 'CESANTIA';
        } else {
          this.detalleEstadoAsegurado = this.asegurado.estadoAsegurado;
        }
      }
      this.changeMenu(this.asegurado);
      this.createImageFromBlob();
      if (this.asegurado?.consultorioId > 0) {
        this.getConsultorio();
      }
      this.getUltimoAporte(this.asegurado);
      this.getDataAdscripcion();
    }
  }

  async getDataVigencia() {
    this.regional = await lastValueFrom(this.ubicacionService.getById(this.regionalId));
    this.centroMedico = await lastValueFrom(this.centroMedicoService.getById(this.centroMedicoId));
  }

  async getConsultorio() {
    this.consultorio = await lastValueFrom(this.consultorioService.getById(this.asegurado.consultorioId));
  }

  createImageFromBlob() {
    if (this.asegurado.imagen.length && this.asegurado.imagen != "Sin Fotografia") {
      const objectURL = 'data:image/png;base64,' + this.asegurado.imagen
      this.imageToShow = this.sanitizer.bypassSecurityTrustUrl(objectURL);
      this.img = true;
    } else {
      this.img = false;
    }
  }

  handleCloseForm($event: boolean) {
    this.openForm = $event;
    if ($event) {
      this.openForm = false;
    }
  }

  getConclusionCesantia(fechaBaja: any) {
    if (fechaBaja) {
      const fecha = this.datePipe.transform(Date.parse(fechaBaja), 'yyyy-MM-dd');
      const conclusionCesantia = new Date(Date.parse(`${fecha}`));
      return conclusionCesantia.setDate(conclusionCesantia.getDate() + 60);
    }
    else return '';
  }

  async getUltimoAporte(asegurado: any) {
    this.loadingBoleta = true;
    this.alertaBoletaAsegurado = false;
    const ci = asegurado?.documentoIdentidadTitular.split(' ')[0];
    this.vigenciaService.getUltimoPago(ci, this.datePipe.transform(Date.parse(asegurado?.fechaNacimientoTitular), 'yyyy-MM-dd'), asegurado.aseguradoId)
      .subscribe({
        next: (x: any) => {
          this.ultimoAporte = x;
          if (this.ultimoAporte) {
            this.aportesAgrupados = this.agruparDatos(this.ultimoAporte);
            if (this.aportesAgrupados.length == 0) {
              this.alertaBoletaAsegurado = true;
            }
          }
        },
        error: () => {
          //
        },
        complete: () => {
          this.loadingBoleta = false;
        },
      });
  }

  agruparDatos(datos: any) {
    const grupos: any = {};
    datos.forEach((item: any) => {
      if (grupos[item.fuentePago]) {
        grupos[item.fuentePago].listaPagos.push({
          mes: item.mes,
          gestion: item.gestion,
          razonSocial: item.razonSocial,
          nombreCompleto: item.nombreCompleto,
          documentoIdentidad: item.documentoIdentidad,
          fechaNacimiento: item.fechaNacimiento
        });
      } else {
        grupos[item.fuentePago] = {
          fuentePago: item.fuentePago,
          listaPagos: [{
            mes: item.mes,
            gestion: item.gestion,
            razonSocial: item.razonSocial,
            nombreCompleto: item.nombreCompleto,
            documentoIdentidad: item.documentoIdentidad,
            fechaNacimiento: item.fechaNacimiento
          }]
        };
      }
    });
    return Object.values(grupos);
  }

  async getDataExterno() {
    const data: any = await lastValueFrom(this.vigenciaService.getPersonalSinAfiliacion(this.ci));
    this.ultimoAporte = data.reduce((grupos: any, item: any) => {
      const clave: any = item.nombreCompleto;
      if (!grupos[clave]) {
        grupos[clave] = {
          nombre: item.nombreCompleto,
          documentoIdentidad: item.documentoIdentidad,
          fechaNacimiento: this.datePipe.transform(item.fechaNacimiento, 'yyyy-MM-dd'),
          aportes: []
        };
      }
      grupos[clave].aportes.push(item);
      return grupos;
    }, {});
    this.ultimoAporte = Object.values(this.ultimoAporte);
    if (this.ultimoAporte.length > 0) {
      this.ultimoAporte.map((z: any) => {
        z.aportesAgrupados = this.agruparDatos(z.aportes);
        return z;
      });
    }
  }

  cabeceraAportes(head: any) {
    const params = head.split('||');
    return `${params[0]}\nC.I. ${params[1]}\nFecha Nacimiento: ${params[2]}`;
  }

  GetUltimaBoletaPago() {
    if (this.asegurado) {
      this.getUltimoAporte(this.asegurado);
    }
  }



  changeMenu(asegurado: any) {
    this.menuTable = [];
    if (this.centroMedicoId == asegurado?.centroMedicoId) {
      this.menuTable = [...this.menuTable,
      {
        label: 'Adscripcion',
        icon: 'pi pi-fw pi-plus-circle',
        styleClass: 'commonButtons',
        command: () => {
          this.openFormAsegCons = true;
        },
      }];
    }
  }

  close() {
    if (this.isCitaMedica == 1) {
      this.router.navigate([`/admin/vigencia/vigencia-asegurado/detalle-asegurado/${this.aseguradoId}`]);
    } else {
      this.router.navigate(['/admin/vigencia/adscripcion/asegurado-list']);
    }
  }

  handleCloseFormConsAseg($event: boolean) {
    this.openFormAsegCons = $event;
    if ($event) {
      this.openFormAsegCons = false;
      this.getData();
    }
  }

  handleCloseFormConsRef($event: boolean) {
    this.openFormAsegRef = $event;
    if ($event) {
      this.openFormAsegRef = false;
      this.getData();
    }
  }

  async getDataAdscripcion() {
    this.adscripcion = await lastValueFrom(this.adscripcionService.getByGrupoFamiliarId(this.asegurado.grupoFamiliarId));
  }
}
