import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { environment } from '@env/environment';

@Injectable({
  providedIn: 'root'
})
export class AporteAseguradoService {

  uri: string;
  controller = 'AporteAsegurados';
  constructor(private http: HttpClient) {
    this.uri = `${environment.citaMedicaApi}/${environment.apiVersion}/${this.controller}`;
  }

  postAporteAsegurado(data: any) {
    return this.http.post(`${this.uri}?autocomplete=1`, data);
  }
}
