import { DatePipe } from '@angular/common';
import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AporteAseguradoService, AseguradosService } from '@pgr-cns/services/cita-medica';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { AdscripcionService, ConsultorioService, VigenciaService } from '@pgr-cns/services/vigencia';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-detalle-asegurado',
  templateUrl: './detalle-asegurado.component.html',
  styleUrls: ['./detalle-asegurado.component.scss']
})
export class DetalleAseguradoComponent implements OnInit {
  @Input() asegurado: any;
  @Input() active = false;

  imageToShow: any;
  img = false;
  ultimoAporte: any = [];
  aportesAgrupados: any = [];
  alertaBoletaAsegurado = false;
  detalleEstadoAsegurado = '';
  consultorio: any;
  loadingBoleta = false;
  ultimoAporteVoluntarioAbogado: any;
  adscripcion: any;
  activeTitular = false;

  constructor(
    private aseguradosService: AseguradosService,
    private pipe: DatePipe,
    private sanitizer: DomSanitizer,
    private adscripcionService: AdscripcionService,
    private consultorioService: ConsultorioService,
    private vigenciaService: VigenciaService,
    private aporteAseguradoService: AporteAseguradoService,
  ) { }

  ngOnInit() {
    if (this.asegurado) {
      this.getDataVigencia();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.imageToShow = null;
    this.img = false;
    this.ultimoAporte = [];
    this.aportesAgrupados = [];
    this.alertaBoletaAsegurado = false;
    if ('active' in changes) {
      if (this.active && this.asegurado) {
        this.getDataVigencia()
      }
    }
    if ('asegurado' in changes) {
      if (this.active && this.asegurado) {
        this.getDataVigencia()
      }

    }
  }

  async getDataVigencia() {
    this.imageToShow = null;
    this.img = false;
    this.ultimoAporte = [];
    this.aportesAgrupados = [];
    this.alertaBoletaAsegurado = false;

    if (this.asegurado) {
      if (this.asegurado.parametroEstadoId == 2) {
        const fechaCesantia: Date = new Date(Date.parse(this.asegurado.fechaFinLaboral));
        fechaCesantia.setDate(fechaCesantia.getDate() + 60);
        const fecha = this.pipe.transform(new Date(), 'yyyy-MM-dd');
        const fechaActual = new Date(Date.parse(`${fecha} 00: 00`));
        if (fechaCesantia >= fechaActual) {
          this.detalleEstadoAsegurado = 'CESANTIA';
        } else {
          this.detalleEstadoAsegurado = this.asegurado.estadoAsegurado;
        }
      }

      this.getImagenAsegurado();
      if (this.asegurado.consultorioId > 0) {
        this.getConsultorio();
      }
      if (this.asegurado) {
        this.getUltimoAporte(this.asegurado);
        this.getDataAdscripcion();
      }
    }
  }

  async getConsultorio() {
    this.consultorio = await lastValueFrom(this.consultorioService.getById(this.asegurado.consultorioId));
  }

  async getImagenAsegurado() {
    if (this.asegurado?.imagen.length && this.asegurado?.imagen != "Sin Fotografia") {
      this.createImageFromBlob();
    }
    else {
      const img = await lastValueFrom(this.aseguradosService.getImagenAsegurado({ aseguradoId: this.asegurado?.aseguradoId }));
      if (img?.imagen.length && img?.imagen != "Sin Fotografia") {
        this.asegurado.imagen = img?.imagen;
        this.createImageFromBlob();
      }
    }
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

  async getUltimoAporte(asegurado: any) {
    this.loadingBoleta = true;
    this.alertaBoletaAsegurado = false;
    const ci = asegurado?.documentoIdentidadTitular.split(' ')[0];
    this.vigenciaService.getUltimoPago(ci, this.pipe.transform(Date.parse(asegurado?.fechaNacimientoTitular), 'yyyy-MM-dd'), asegurado?.aseguradoId)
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

            this.saveUltimoAporte(x);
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
          enteGestor: item.enteGestor,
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
            enteGestor: item.enteGestor,
          }]
        };
      }
    });
    return Object.values(grupos);
  }

  async getUltimoAporteExterno(asegurado: any) {
    this.loadingBoleta = true;
    const ci = asegurado?.documentoIdentidadTitular.split(' ')[0];
    this.vigenciaService.getUltimoPagoExterno(ci, this.pipe.transform(Date.parse(asegurado?.fechaNacimientoTitular), 'yyyy-MM-dd'), asegurado?.aseguradoId)
      .subscribe({
        next: (x: any) => {
          if (x) {
            const aportesExternos = this.agruparDatos(x);
            this.aportesAgrupados = [...this.aportesAgrupados, ...aportesExternos];
            this.saveUltimoAporte(x);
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

  GetUltimaBoletaPago() {
    this.ultimoAporte = [];
    this.aportesAgrupados = [];
    this.alertaBoletaAsegurado = false;
    if (this.asegurado) {
      this.getUltimoAporte(this.asegurado);
    }
  }

  async getDataAdscripcion() {
    this.adscripcion = await lastValueFrom(this.adscripcionService.getByGrupoFamiliarId(this.asegurado.grupoFamiliarId));
  }

  saveUltimoAporte(aportes: any) {
    if (aportes.length === 0) {
      return;
    }
    const maxAporte = (aporte1: any, aporte2: any) => {
      if (aporte1.gestion > aporte2.gestion) {
        return aporte1;
      } else if (aporte1.gestion < aporte2.gestion) {
        return aporte2;
      } else {
        return aporte1.mes > aporte2.mes ? aporte1 : aporte2;
      }
    };
    const ultimoAporte = aportes.reduce(maxAporte);
    const data: any = {
      grupoFamiliarId: this.asegurado?.grupoFamiliarId,
      gestion: ultimoAporte?.gestion,
      mes: ultimoAporte?.mes,
      razonSocial: ultimoAporte?.razonSocial,
      nit: "",
      tipoRegistro: 1,
      fuente: ultimoAporte.fuentePago
    };
    if (ultimoAporte.fuentePago == "IBC") {
      data.fechaUltimoPago = ultimoAporte.fechaUltimoPago;
    }
    this.aporteAseguradoService.postAporteAsegurado(data).subscribe();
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

  getConclusionCesantia(fechaBaja: any) {
    if (fechaBaja) {
      const fecha = this.pipe.transform(Date.parse(fechaBaja), 'yyyy-MM-dd');
      const conclusionCesantia = new Date(Date.parse(`${fecha}`));
      return conclusionCesantia.setDate(conclusionCesantia.getDate() + 60);
    }
    else return '';
  }

  detailASegurado() {
    window.open(`/admin/vigencia/vigencia-asegurado/detalle-asegurado/${this.asegurado?.aseguradoId}`, '_blank');
  }

  getActiveTitular() {
    this.activeTitular = true;
  }
}
