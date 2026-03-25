import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
// import { OrganigramaJerarquia } from '../../interfaces/erpCNS/organigramaJerarquia';
import { environment } from '@env/environment';

@Injectable({
  providedIn: 'root',
})
export class OrganigramaService {
  uri: string;

  constructor(private http: HttpClient) {
    if (environment.production) {
      this.uri = `${environment.api}/erpcns/${environment.apiVersion}`;
    } else {
      this.uri = `${environment.erpCnsApi}/${environment.apiVersion}`;
    }
  }

  getSearchOrganigrama(id: number, search: string) {
    search = search.length > 0 ? `?search=${search}` : '';
    return this.http
      .get<any[]>(`${this.uri}/Organigrama/searchOrganigrama/${id}${search}`)
      .pipe(
        map((response) => {
          return response;
        })
      )
      .toPromise();
  }

  getOrganigramaRegionalDistrital(id: number) {
    //search = search.length > 0 ? `?search=${search}` : '';
    return this.http
      .get<any[]>(`${this.uri}/Organigrama/GetOrganigramaRegionalDistrital?OrganigramaId=${id}`)
      .pipe(
        map((response) => {
          return response;
        })
      )
      .toPromise();
  }

  getGetOrganigramaJerarquia(organigramaId: number) {
    return this.http
      .get<any[]>(
        `${this.uri}/Organigrama/GetOrganigramaJerarquia/${organigramaId}`
      )
      .pipe(
        map((response) => {
          return response;
        })
      )
      .toPromise();
  }

  getSearchGetOrganigramaJerarquia(
    regionalId: number,
    search: string,
    autocomplete?: boolean
  ) {
    return this.http
      .get<any[]>(
        `${this.uri
        }/Organigrama/SearchOrganigramaJerarquia?regionalId=${regionalId}&search=${search}${autocomplete ? '&autocomplete=1' : ''
        }`
      )
      .pipe(
        map((response) => {
          return response;
        })
      )
      .toPromise();
  }

  getOrganigramaByIds(id: number) {
    return this.http
      .get<any[]>(`${this.uri}/Organigrama/GetByIds/${id}`)
      .pipe(
        map((response) => {
          return response;
        })
      )
      .toPromise();
  }
}
