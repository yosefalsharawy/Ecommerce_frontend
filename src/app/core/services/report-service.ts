import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { IReportRes } from '../models/report.model';

@Injectable({
  providedIn: 'root',
})
export class ReportService {
  private apiURL = environment.apiURL + 'report';

  constructor(private _http: HttpClient) {}

  getSalesReport(startDate?: string, endDate?: string): Observable<IReportRes> {
    let params = new HttpParams();
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);

    return this._http.get<IReportRes>(`${this.apiURL}/sales`, { params });
  }
}
