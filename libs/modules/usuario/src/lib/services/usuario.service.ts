import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';

import { DatosEmpleo, Gestion, Tarjeta, Usuario } from '../interfaces/usuario';
import { environment } from '@env/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  readonly url: string;
  readonly rootURL = 'entities';
  constructor(private http: HttpClient) { 
    if (environment.production) {
      this.url = `${environment.api}/usuario/${environment.apiVersion}/`;
    } else {
      this.url = `${environment.apiSecurity}/${environment.apiVersion}/`;
    } 
  }

  getAll(page: number, pageSize: number, search: string) {
      return this.http.get<Usuario>(`${this.url}${this.rootURL}?page=${page}&pageSize=${pageSize}`)
        .pipe(map(response => {
          return response;
        }));
  }

  // getPersona(DocumentoIdentidad:number, FechaNacimiento: string): Observable<Usuario>{
  //   let direccion = "https://localhost:5001/v1/RrhhPersonas?DocumentoIdentidad="+DocumentoIdentidad+"&FechaNacimiento="+ FechaNacimiento;
  //   return this.http.get<Usuario>(direccion).pipe(map(response=>{
  //     return response;
  //   }));

  // }
  
  // getDatosEmpleo(id:number):Observable<DatosEmpleo>{
  //   let direccion ="https://localhost:5001/v1/RrhhEmpleados?Id="+id;
  //   return this.http.get<DatosEmpleo>(direccion).pipe(map(response=>{
  //     return response;
  //   }))
  // }

  // getFotoProfile(imagenId:number):Observable<Blob>{
  //   return this.http.get("https://localhost:5001/v1/RrhhPersonas/Imagen?imagenId="+imagenId, {responseType:'blob'}).pipe(map(response=>{
  //     return response;
  //   }));
  // }

  // getTarjeta(personaId: number, DocumentoIdentidad: string, gestion: number, mes: number): Observable<Tarjeta>{
  //   let direccion ="https://localhost:5001/v1/RrhhTarjeta?personaId="+personaId+"&DocumentoIdentidad="+DocumentoIdentidad+"&Gestion="+gestion+"&Mes="+mes;
  //   return this.http.get<Tarjeta>(direccion).pipe(map(response=>{
  //     return response;
  //   }))
  // }

}
