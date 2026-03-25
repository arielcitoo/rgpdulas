import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '@env/environment';

@Injectable({
  providedIn: 'root'
})
export class AseguradoService {
  uri: string;
  controller: string = 'Asegurados';
  constructor(private http: HttpClient) {
    this.uri = `${environment.vigenciaApi}/${environment.apiVersion}/${this.controller}`;
  }

  postConsultorio(data: any) {
    return this.http.post(`${this.uri}/ConsultorioUpdate`, data);
  }


  postReferencias(data: any) {
    return this.http.post(`${this.uri}/DatosUpdate`, data);
  }

}
