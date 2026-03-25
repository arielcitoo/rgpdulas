import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '@env/environment';

@Injectable({
  providedIn: 'root',
})
export class PersonalService {
  uri: string;
  controller: string = 'Users';
  constructor(private http: HttpClient) {
    this.uri = `${environment.api}/auth/${environment.apiVersion}/${this.controller}`;
  }

  getAll(search: string, autocomplete?: boolean) {
    return this.http
      .get<any[]>(
        `${this.uri}/Search?query=${search}${autocomplete ? '&autocomplete=1' : ''}`
      ).toPromise();
  }
}
