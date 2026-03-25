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
export class RrhhPersonaService {
  readonly url: string;
  constructor(private http: HttpClient) { 
    if (environment.production) {
      this.url = `${environment.api}/erpcns/${environment.apiVersion}/RecursosHumanos`;
    } else {
      this.url = `${environment.erpCnsApi}/${environment.apiVersion}/RecursosHumanos`;
    } 
  }

  getPersona(DocumentoIdentidad:string, FechaNacimiento: string): Observable<Usuario>{
    return this.http.get<Usuario>(`${this.url}/Personas?DocumentoIdentidad=${DocumentoIdentidad}&FechaNacimiento=${FechaNacimiento}`).pipe(map(response=>{
      return response;
    }));
  }

    getFotoProfile(imagenId:string):Observable<Blob>{
    return this.http.get(`${this.url}/Personas/Imagen?imagenId=${imagenId}`, {responseType:'blob'}).pipe(map(response=>{
      return response;
    })); 
  }

}
