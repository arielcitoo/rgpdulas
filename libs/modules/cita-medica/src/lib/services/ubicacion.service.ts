import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { environment } from '@env/environment';

@Injectable({
  providedIn: 'root',
})
export class UbicacionService {
  uri: string;
  controller: string = 'Ubicaciones';

  constructor(private http: HttpClient) {
    this.uri = `${environment.citaMedicaApi}/${environment.apiVersion}/${this.controller}`;
  }

  getById(id: number) {
    return this.http.get(`${this.uri}/${id}`);
  }

  getAll(dataQuery: any) {
    return this.http.get<any[]>(`${this.uri}`, {
      params: dataQuery as HttpParams,
    });
  }

  getAll2(data: any) {
    return this.http
      .get<any[]>(`${this.uri}`, { params: data as HttpParams })
      .pipe(
        map((response) => {
          return response;
        })
      );
  }
}
