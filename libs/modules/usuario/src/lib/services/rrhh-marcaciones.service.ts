import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';

import { DatosEmpleo, Gestion, Tarjeta, Usuario } from '../interfaces/usuario';
import { environment } from '@env/environment';
import { Observable } from 'rxjs';
import * as IMarcacion from '../interfaces/usuario';

@Injectable({
  providedIn: 'root',
})
export class RrhhMarcacionesService {
  readonly url: string;
  constructor(private http: HttpClient) {
    if (environment.production) {
      this.url = `${environment.api}/erpcns/${environment.apiVersion}/RecursosHumanos`;
    } else {
      this.url = `${environment.erpCnsApi}/${environment.apiVersion}/RecursosHumanos`;
    }
  }

  getGestionesByPersonaId(personaId: number) {
    return this.http
      .get<IMarcacion.Gestion[]>(
        `${this.url}/Marcaciones/Gestiones/${personaId}`
      )
      .pipe(
        map((response) => {
          return response.map((resp: any) => {
            return { ...resp, gestion: resp };
          });
        })
      );
  }
}
