import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';

import { DatosEmpleo, Gestion, Tarjeta, Usuario } from '../interfaces/usuario';
import { environment } from '@env/environment';
import { Observable } from 'rxjs';
import * as IMarcacion from '../interfaces/usuario';

@Injectable({
  providedIn: 'root'
})
export class RrhhTarjetaService {
  readonly url: string;
  constructor(private http: HttpClient) { 
    if (environment.production) {
      this.url = `${environment.api}/erpcns/${environment.apiVersion}/RecursosHumanos`;
    } else {
      this.url = `${environment.erpCnsApi}/${environment.apiVersion}/RecursosHumanos`;
    } 
  }

  getTarjeta(personaId: number, DocumentoIdentidad: string, gestion: number, mes: number): Observable<Tarjeta>{
    return this.http.get<Tarjeta>(`${this.url}/TarjetaAsistencia?personaId=${personaId}&DocumentoIdentidad=${DocumentoIdentidad}&Gestion=${gestion}&Mes=${mes}`).pipe(map(response=>{
      return response;
    }))
  }

}
