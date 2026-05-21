import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { ISubCategoriesRes, ISubCategoryRes } from '../models/subCategory.model';

@Injectable({
  providedIn: 'root',
})
export class SubCategoryService {
  private apiURL = environment.apiURL + 'subCategory';

  constructor(private _http: HttpClient) {}

  getAllSubCategories(params: HttpParams | Record<string, string | number | boolean> = {}) {
    return this._http.get<ISubCategoriesRes>(this.apiURL, { params });
  }

  addSubCategory(name: string, category: string) {
    return this._http.post<ISubCategoryRes>(`${this.apiURL}/addSubCategory`, { name, category });
  }

  deleteSubCategory(id: string) {
    return this._http.delete(`${this.apiURL}/${id}`);
  }

  updateSubCategory(id: string, name: string, category?: string) {
    const payload: { name: string; category?: string } = { name };
    if (category) payload.category = category;
    return this._http.put<ISubCategoryRes>(`${this.apiURL}/${id}`, payload);
  }

  restoreSubCategory(id: string, name?: string, category?: string) {
    const payload: { isDeleted: boolean; name?: string; category?: string } = {
      isDeleted: false,
      ...(name && { name }),
      ...(category && { category }),
    };
    return this._http.patch<ISubCategoryRes>(`${this.apiURL}/${id}`, payload);
  }
}
