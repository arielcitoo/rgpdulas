import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { environment } from '@env/environment';

@Injectable({
  providedIn: 'root'
})
export class UbicacionService {
  uri: string;
  controller = 'Ubicaciones';

  constructor(private http: HttpClient) {
    if (environment.production) {
      this.uri = `${environment.api}/erpcns/${environment.apiVersion}/${this.controller}`;
    } else {
      this.uri = `${environment.erpCnsApi}/${environment.apiVersion}/${this.controller}`;
    }
  }

  getAll(dataQuery: any) {
    return this.http.get<any[]>(`${this.uri}/RegionalesDistritales`, { params: dataQuery as HttpParams });
  }

  getById(ubicacionId: number) {
    return this.http.get<any[]>(`${this.uri}/${ubicacionId}`);
  }
}
