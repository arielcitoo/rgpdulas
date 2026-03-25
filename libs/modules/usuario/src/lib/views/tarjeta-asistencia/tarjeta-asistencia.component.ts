import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { lastValueFrom } from 'rxjs';
import { Gestion, Mes } from '../../interfaces/usuario';
import { RrhhTarjetaService } from '../../services/rrhh-tarjeta.service';
import { RrhhMarcacionesService } from '../../services/rrhh-marcaciones.service';

@Component({
  selector: 'pgr-cns-tarjeta-asistencia',
  templateUrl: './tarjeta-asistencia.component.html',
  styleUrls: ['./tarjeta-asistencia.component.scss'],
})
export class TarjetaAsistenciaComponent implements OnInit {
  ci: string = '';
  id: number = 0;
  gestiones: any;
  gesActual: number = 2022;
  mesActual: any;
  selectedMes: any;
  dataTarjeta: any;
  selectedGestion!: Gestion;
  displayResponsive: boolean = false;
  displayMaximizable: boolean = false;
  eventos: any;

  meses: Mes[] = [
    { code: '1', nombre: 'Enero' },
    { code: '2', nombre: 'Febrero' },
    { code: '3', nombre: 'Marzo' },
    { code: '4', nombre: 'Abril' },
    { code: '5', nombre: 'Mayo' },
    { code: '6', nombre: 'Junio' },
    { code: '7', nombre: 'Julio' },
    { code: '8', nombre: 'Agosto' },
    { code: '9', nombre: 'Septiembre' },
    { code: '10', nombre: 'Octubre' },
    { code: '11', nombre: 'Noviembre' },
    { code: '12', nombre: 'Diciembre' },
  ];
  constructor(
    private route: ActivatedRoute,
    private rrhhMarcacionesService: RrhhMarcacionesService,
    private rrhhTarjetaService: RrhhTarjetaService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(async (routeParams) => {
      this.ci = routeParams.ci;
      this.id = routeParams.id;

      this.gestiones = await lastValueFrom(
        this.rrhhMarcacionesService.getGestionesByPersonaId(this.id)
      );

      if (this.gestiones.length > 0) this.gesActual = this.gestiones[0].gestion;

      this.mesActual = new Date().getMonth() + 1;
      this.selectedMes = this.meses.find((x) => x.code == this.mesActual);
      this.getTarjeta();
    });
  }

  onChangeGestion(obj: any): void {
    this.gesActual = obj.value.gestion;
    this.getTarjeta();
  }

  onChangeMeses(obj: any): void {
    this.mesActual = obj.value.code;
    this.getTarjeta();
  }

  getTarjeta() {
    this.rrhhTarjetaService
      .getTarjeta(this.id, this.ci, this.gesActual, this.mesActual)
      .subscribe((dataTarjeta: any) => {
        this.dataTarjeta = dataTarjeta;
      });
  }
  showResponsiveDialog(obj: any) {
    this.displayResponsive = true;
    this.eventos = obj;
    if (obj?.marcacionExcepcion == undefined) {
      this.eventos.marcacionExcepcion = null;
    } else {
      this.eventos.marcacionExcepcion = (obj?.marcacionExcepcion)
        .trim()
        .split(' ');
    }
  }
}
