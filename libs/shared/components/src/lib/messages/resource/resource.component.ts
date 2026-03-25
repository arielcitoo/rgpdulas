import { Component, OnInit } from '@angular/core';
import { Error } from '../../models/error';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'pgr-cns-resource',
  templateUrl: './resource.component.html',
  styleUrls: ['./resource.component.scss']
})
export class ResourceComponent implements OnInit{
  errores: Error[] = [
    {
      titulo: "Acceso no autorizado",
      codigo: "401",
      descripcion: "No tiene permiso de acceder al recurso solicitado."
    },
    {
      titulo: "La página no se encuentra.",
      codigo: "404",
      descripcion: "La página no se encuentra. Se puede revisar los enlaces permanentes."
    },
    {
      titulo: "No se tiene permiso de acceso",
      codigo: "403",
      descripcion: "No se tiene permiso de acceso. Se puede limpiar el caché y hacer pruebas deshabilitando firewalls."
    },
    {
      titulo: "El método HTTP utilizado no está permitido para el recurso solicitado",
      codigo: "405",
      descripcion: "El método HTTP utilizado no está permitido para el recurso solicitado. Se debe verificar que el método HTTP utilizado en la solicitud esté permitido para el recurso."
    },
    {
      titulo: "Se requiere autenticación proxy",
      codigo: "407",
      descripcion: "Se requiere autenticación proxy."
    },
    {
      titulo: "Se alcanzó el tiempo de espera de la solicitud",
      codigo: "408",
      descripcion: "Se alcanzó el tiempo de espera de la solicitud."
    },
    {
      titulo: "Se trata de un error de servidor",
      codigo: "500",
      descripcion: "Se trata de un error de servidor."
    },
  ];
  error!: Error;
  codigo = '';

  constructor(private route: ActivatedRoute,) { }

  ngOnInit(): void {
    this.route.params.subscribe((routeParams) => {
      this.codigo = routeParams.codigo;
      this.error = this.errores.find(error => error.codigo === this.codigo);
    });
  }
}
