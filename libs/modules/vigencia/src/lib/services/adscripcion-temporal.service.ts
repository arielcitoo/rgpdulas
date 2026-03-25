import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '@env/environment';

@Injectable({
  providedIn: 'root'
})
export class AdscripcionTemporalService {
  uri: string;
  controller: string = 'AdscripcionesTemporales';
  constructor(private http: HttpClient) {
    this.uri = `${environment.citaMedicaApi}/${environment.apiVersion}/${this.controller}`;
  }

  getById(id: number) {
    return this.http.get(`${this.uri}/${id}`);
  }

  getByGrupoFamiliarId(grupoFamiliarId: number) {
    return this.http.get(`${this.uri}/byGrupoFamiliar/${grupoFamiliarId}`);
  }

  getPage(dataQuery: any) {
    return this.http.get(`${this.uri}/pages`, {
      params: dataQuery as HttpParams,
    });
  }

  post(data: any) {
    return this.http.post(`${this.uri}`, data);
  }

  put(id: string, data: any) {
    return this.http.put(`${this.uri}/${id}`, data);
  }

  delete(id: string) {
    return this.http.delete(`${this.uri}/${id}`);
  }
}
