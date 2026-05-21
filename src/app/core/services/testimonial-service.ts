import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { ITestimonial, ITestimonialRes } from '../models/testimonial';

@Injectable({
  providedIn: 'root',
})
export class TestimonialService {
  private apiURL = environment.apiURL + 'testimonial';

  constructor(private _http: HttpClient) {}

  addReview(comment: string, stars: number): Observable<ITestimonial> {
    return this._http.post<ITestimonial>(this.apiURL, { comment, stars });
  }

  getApprovedTestimonials(): Observable<ITestimonialRes> {
    return this._http.get<ITestimonialRes>(this.apiURL);
  }

  getAllTestimonials(): Observable<ITestimonialRes> {
    return this._http.get<ITestimonialRes>(`${this.apiURL}/all`);
  }

  getMyReview(): Observable<{ message: string; data: ITestimonial | null }> {
    return this._http.get<{ message: string; data: ITestimonial | null }>(`${this.apiURL}/my-review`);
  }

  updateStatus(id: string, newStatus: 'approved' | 'refused'): Observable<ITestimonial> {
    return this._http.patch<ITestimonial>(`${this.apiURL}/${id}`, { newStatus });
  }
}
