import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { IUsersRes } from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private apiURL = environment.apiURL + 'user';

  constructor(private _http: HttpClient) {}

  getAllUsers(params: HttpParams | Record<string, string> = {}) {
    return this._http.get<IUsersRes>(this.apiURL, { params });
  }
}
