import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '@env/environment';

@Injectable({
  providedIn: 'root',
})
export class ParametricasService {
  uri: string;
  controller: string = 'Parametricas';
  constructor(private http: HttpClient) {
    this.uri = `${environment.citaMedicaApi}/${environment.apiVersion}/${this.controller}`;
  }

  getEstadosReserva(dataQuery: any) {
    return this.http.get<any[]>(`${this.uri}/estadoReserva`, {
      params: dataQuery as HttpParams,
    });
  }

  getTipoConsultorio(dataQuery: any) {
    return this.http.get<any[]>(`${this.uri}/tipoConsultorio`, {
      params: dataQuery as HttpParams,
    });
  }
}
