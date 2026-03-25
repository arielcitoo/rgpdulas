import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AseguradosService } from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AdscripcionService, ConsultorioService, VigenciaService } from '@pgr-cns/services/vigencia';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { LocalStorageService } from '@pgr-cns/shared/components';
import { MenuItem } from 'primeng/api';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'pgr-cns-detalle-asegurado',
  templateUrl: './detalle-asegurado.component.html',
  styleUrls: ['./detalle-asegurado.component.scss']
})
export class DetalleAseguradoComponent implements OnInit {
  aseguradoId = 0;
  ci = '';
  externo = false;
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
  isCesantia = false;
  detalleEstadoAsegurado = '';
  ultimoAporte: any = [];
  aportesAgrupados: any = [];
  ultimoAporteVoluntarioAbogado: any;
  alertaBoletaAsegurado = false;
  loadingBoleta = false;
  adscripcion: any;

  openFormAsegPhone = false;
  activeKardex = false;
  activeTitular = false;

  kardexData: any;
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private aseguradosService: AseguradosService,
    private vigenciaService: VigenciaService,
    private sanitizer: DomSanitizer,
    private localStorage: LocalStorageService,
    private consultorioService: ConsultorioService,
    private datePipe: DatePipe,
    private adscripcionService: AdscripcionService
  ) { }

  ngOnInit(): void {
    const keyParam = 'Vigencia del Asegurado';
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
      // this.createImageFromBlob();
      if (this.asegurado?.consultorioId > 0) {
        this.getConsultorio();
      }
      this.getUltimoAporte(this.asegurado);
      this.getDataAdscripcion();
      this.getImagenAsegurado();
      this.getDireccionAsegurado();
    }
  }

  async getDireccionAsegurado() {
    const dir = await lastValueFrom(this.aseguradosService.getDireccionAsegurado({ grupoFamiliarId: this.asegurado?.grupoFamiliarId }));
    this.asegurado.direccion = dir;
  }

  async getImagenAsegurado() {
    const img = await lastValueFrom(this.aseguradosService.getImagenAsegurado({ aseguradoId: this.aseguradoId }));

    if (img?.imagen.length && img?.imagen != "Sin Fotografia") {
      this.asegurado.imagen = img?.imagen;
      this.createImageFromBlob();
    }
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

  changeMenu(asegurado: any) {
    return;
  }

  handleCloseForm($event: boolean) {
    this.openForm = $event;
    if ($event) {
      this.openForm = false;
    }
  }

  close() {
    this.router.navigate(['/admin/vigencia/vigencia-asegurado/vigencia-asegurado-list']);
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
            this.aportesAgrupados = this.agruparDatos(this.ultimoAporte).map((aporte: any) => {
              if (aporte.fuentePago === 'VOLUNTARIO' || aporte.fuentePago === 'ABOGADO') {
                return {
                  ...aporte,
                  fuentePago: 'Kardex - Cotización'
                };
              }
              return aporte;
            });

            if (this.aportesAgrupados.length == 0) {
              this.alertaBoletaAsegurado = true;
            }
            const aporteCNS = this.aportesAgrupados.find((x: any) => x.fuentePago == 'Kardex - Cotización');
            if (aporteCNS) {
              this.ultimoAporteVoluntarioAbogado = `${aporteCNS.listaPagos[0].mes} ${aporteCNS.listaPagos[0].gestion}`
            }

          }
        },
        error: () => {
          return;
        },
        complete: () => {
          this.loadingBoleta = false;
          this.getUltimoAporteExterno(asegurado);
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
          fechaNacimiento: item.fechaNacimiento,
          enteGestor: item.enteGestor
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
            fechaNacimiento: item.fechaNacimiento,
            enteGestor: item.enteGestor
          }]
        };
      }
    });
    return Object.values(grupos);
  }


  async getUltimoAporteExterno(asegurado: any) {
    this.loadingBoleta = true;
    const ci = asegurado?.documentoIdentidadTitular.split(' ')[0];
    this.vigenciaService.getUltimoPagoExterno(ci, this.datePipe.transform(Date.parse(asegurado?.fechaNacimientoTitular), 'yyyy-MM-dd'), asegurado?.aseguradoId)
      .subscribe({
        next: (x: any) => {
          if (x) {
            const aportesExternos = this.agruparDatos(x);
            this.aportesAgrupados = [...this.aportesAgrupados, ...aportesExternos];
          }
        },
        error: () => {
          return;
        },
        complete: () => {
          this.loadingBoleta = false;
        },
      });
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

  async getDataAdscripcion() {
    this.adscripcion = await lastValueFrom(this.adscripcionService.getByGrupoFamiliarId(this.asegurado.grupoFamiliarId));
  }

  getEstadoEmpresa(estado: number) {
    switch (estado) {
      case 1: return "ACTIVO";
      case 2: return "BAJA TEMPORAL";
      case 3: return "BAJA DEFINITIVA";
      default: return;
    }
  }


  calcularEdad(fechaNacimiento: string) {
    const fechaNacimientoDate = new Date(fechaNacimiento);
    const today = new Date();
    const age = today.getFullYear() - fechaNacimientoDate.getFullYear();
    const m = today.getMonth() - fechaNacimientoDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < fechaNacimientoDate.getDate())) {
      return age - 1;
    }
    return age;
  }

  AsignAseguradoPhone($event: string) {
    this.asegurado.celular = $event;
  }

  handleCloseFormAsegPhone($event: boolean) {
    this.openFormAsegPhone = $event;
    if ($event) {
      this.openFormAsegPhone = false;
    }
  }

  handleCloseFormConsAseg($event: boolean) {
    this.openFormAsegCons = $event;
    if ($event) {
      this.openFormAsegCons = false;
      this.getDataAdscripcion();
    }
  }

  getAportesEmpresa() {
    this.activeKardex = true;
    if (this.asegurado?.parametroTipoSeguroId == 2 || this.asegurado?.parametroTipoSeguroId == 8) {
      this.aseguradosService.getAportesVoluntarioAbogado({ titularId: this.asegurado?.titularId, top: 3 }).subscribe({
        next: (x: any) => {
          this.kardexData = x;
        }
      });
    }
    else {
      this.aseguradosService.getAportesEmpresa({ empresaAfiliadaId: this.asegurado?.empresaAfiliadaId, top: 3 }).subscribe({
        next: (x: any) => {
          this.kardexData = x;
        }
      });
    }
  }


  getActiveTitular() {
    this.activeTitular = true;
  }


  getColClass(): string {
    if (this.asegurado) {
      return this.asegurado?.parametroTipoParentescoId === "1" ? 'col-12' : 'col-6';
    } else return 'col-12';
  }
}

