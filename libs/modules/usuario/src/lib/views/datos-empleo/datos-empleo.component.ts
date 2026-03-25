import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { RrhhEmpledoService } from '../../services/rrhh-empleado.service';

@Component({
  selector: 'pgr-cns-datos-empleo',
  templateUrl: './datos-empleo.component.html',
  styleUrls: ['./datos-empleo.component.scss'],
})
export class DatosEmpleoComponent implements OnInit {
  dataEmpleo: any;
  estado: string="ACTIVO";
  empleadoId:number=0;
  constructor(
    private rrhhEmpledoService: RrhhEmpledoService,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(routeParams => {
      this.empleadoId=routeParams.id
      this.getEmpleado();
    });
  }

  getEmpleado() {
    this.rrhhEmpledoService
      .getDatosEmpleo(this.empleadoId)
      .subscribe((dataEmpleo) => {
        this.dataEmpleo = dataEmpleo;
        this.estado = dataEmpleo.estado == 'A' ? 'Activo' : 'Inactivo';
      });
  }
}
