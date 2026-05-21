import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { ICategoriesRes, ICategoryRes } from '../models/category.model';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private apiURL = environment.apiURL + 'category';

  constructor(private _http: HttpClient) {}

  getAllCategories(params: HttpParams | Record<string, string | number | boolean> = {}) {
    return this._http.get<ICategoriesRes>(this.apiURL, { params });
  }

  addCategory(name: string) {
    return this._http.post<ICategoryRes>(`${this.apiURL}/addGategory`, { name });
  }

  deleteCategory(id: string) {
    return this._http.delete(`${this.apiURL}/${id}`);
  }

  updateCategory(id: string, name: string) {
    return this._http.put<ICategoryRes>(`${this.apiURL}/${id}`, { name });
  }

  restoreCategory(id: string, name?: string) {
    const payload: { isDeleted: boolean; name?: string } = {
      isDeleted: false,
      ...(name && { name }),
    };
    return this._http.patch<ICategoryRes>(`${this.apiURL}/${id}`, payload);
  }
}
