import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { IProductRes, IProductsRes } from '../models/product.model';

// Generic filter shape used by product API calls
export type ProductQueryParams =
  | HttpParams
  | Record<string, string | number | boolean | readonly (string | number | boolean)[]>;

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  constructor(private _http: HttpClient) {}
  private apiURL = environment.apiURL + 'product';

  // public
  getAllProducts(params: ProductQueryParams = {}) {
    return this._http.get<IProductsRes>(this.apiURL, { params });
  }

  getProductBySlug(slug: string) {
    return this._http.get<IProductRes>(this.apiURL + '/' + slug);
  }

  // admin
  addProduct(data: FormData) {
    return this._http.post<IProductRes>(this.apiURL + '/addProduct', data);
  }

  updateProduct(id: string, data: FormData) {
    return this._http.put<IProductRes>(`${this.apiURL}/${id}`, data);
  }

  deleteProduct(id: string) {
    return this._http.delete(`${this.apiURL}/${id}`);
  }

  restoreProduct(
    id: string,
    payload: { isDeleted: boolean; category?: string; subCategory?: string } = { isDeleted: false },
  ) {
    return this._http.patch<IProductRes>(`${this.apiURL}/${id}`, payload);
  }
}
