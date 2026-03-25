import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { environment } from '@env/environment';

@Injectable({
  providedIn: 'root'
})
export class ConsultorioUsuarioService {
  uri: string;
  controller = 'ConsultorioUsuarios';
  constructor(private http: HttpClient) {
    this.uri = `${environment.citaMedicaApi}/${environment.apiVersion}/${this.controller}`;
  }

  getByUser() {
    return this.http.get(`${this.uri}/byUser`);
  }

  getPage(dataQuery: any) {
    return this.http.get(`${this.uri}/pages`, { params: dataQuery as HttpParams });
  }

  post(data: any) {
    return this.http.post(`${this.uri}`, data);
  }

  delete(id: string) {
    return this.http.delete(`${this.uri}/${id}`);
  }
}
