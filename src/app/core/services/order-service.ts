import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { IOrderRes, IOrdersRes } from '../models/order.model';
import { BehaviorSubject, tap } from 'rxjs';
import { IOrder } from '../models/order.model';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  constructor(private _http: HttpClient) {}
  private apiURL = environment.apiURL + 'order';

  private ordersData = new BehaviorSubject<IOrder[]>([]);
  orders$ = this.ordersData.asObservable();

  placeOrder(addressText: string, phone: string) {
    const payload = {
      address: {
        label: 'Home',
        addressText: addressText,
      },
      phone,
    };
    return this._http.post<IOrderRes>(this.apiURL, payload);
  }

  getOrders() {
    return this._http.get<IOrdersRes>(this.apiURL);
  }

  getAllOrdersAdmin() {
    return this._http
      .get<IOrdersRes>(`${this.apiURL}/allOrders`)
      .pipe(tap((res) => this.ordersData.next(res.data)));
  }

  updateOrderStatus(id: string, newStatus: string) {
    return this._http.patch<IOrderRes>(`${this.apiURL}/updateStatus/${id}`, { newStatus }).pipe(
      tap((res) => {
        const current = this.ordersData.getValue();
        const index = current.findIndex((o) => o._id === res.data._id);
        if (index !== -1) {
          current[index] = { ...current[index], ...res.data, user: current[index].user }; //did that because when confirming the user will be fetched again and will be uknown! so keep it
          this.ordersData.next([...current]);
        }
      }),
    );
  }

  updateRefundStatus(id: string, newStatus: string) {
    return this._http
      .patch<IOrderRes>(`${this.apiURL}/updateRefundStatus/${id}`, { newStatus })
      .pipe(
        tap((res) => {
          const current = this.ordersData.getValue();
          const index = current.findIndex((o) => o._id === res.data._id);
          if (index !== -1) {
            current[index] = { ...current[index], ...res.data, user: current[index].user };
            this.ordersData.next([...current]);
          }
        }),
      );
  }

  cancelOrder(id: string) {
    return this._http.patch<IOrderRes>(`${this.apiURL}/cancel/${id}`, {});
  }

  requestRefund(id: string, reason: string) {
    return this._http.post<IOrderRes>(`${this.apiURL}/requestRefund/${id}`, { reason });
  }
}
