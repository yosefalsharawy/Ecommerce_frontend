import { Component, OnInit, OnDestroy } from '@angular/core';
import { OrderService } from '../../core/services/order-service';
import { CommonModule, DatePipe, AsyncPipe } from '@angular/common';
import { Observable, Subscription } from 'rxjs';
import { IOrder, IOrderUser } from '../../core/models/order.model';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-order',
  standalone: true,
  imports: [CommonModule, DatePipe, AsyncPipe],
  templateUrl: './order.html',
  styleUrl: './order.css',
})
export class Order implements OnInit, OnDestroy {
  orders$: Observable<IOrder[]>;
  pendingStatus: Record<string, string> = {};
  private subs = new Subscription();

  constructor(private _orderService: OrderService) {
    this.orders$ = this._orderService.orders$;
  }

  ngOnInit(): void {
    this.subs.add(
      this._orderService.getAllOrdersAdmin().subscribe({
        next: (res) => {
          res.data.forEach((order) => {
            this.pendingStatus[order._id] = order.status;
          });
        },
        error: (err: HttpErrorResponse) => console.error('Failed to load orders', err),
      }),
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  onStatusChange(orderId: string, event: Event) {
    this.pendingStatus[orderId] = (event.target as HTMLSelectElement).value;
  }

  isStatusChanged(order: IOrder): boolean {
    return this.pendingStatus[order._id] !== order.status;
  }

  confirmStatus(orderId: string) {
    const newStatus = this.pendingStatus[orderId];
    if (!newStatus) return;
    this.subs.add(
      this._orderService.updateOrderStatus(orderId, newStatus).subscribe({
        next: (res) => {
          this.pendingStatus[res.data._id] = res.data.status;
        },
        error: (err: HttpErrorResponse) => alert(err.error?.message || 'Error updating status'),
      }),
    );
  }

  updateRefund(orderId: string, newStatus: string) {
    this.subs.add(
      this._orderService.updateRefundStatus(orderId, newStatus).subscribe({
        error: (err: HttpErrorResponse) =>
          alert(err.error?.message || 'Error updating refund status'),
      }),
    );
  }

  getUserName(user: string | IOrderUser): string {
    return typeof user === 'object' && user !== null ? user.name : 'Unknown';
  }

  getUserEmail(user: string | IOrderUser): string {
    return typeof user === 'object' && user !== null ? user.email : 'N/A';
  }
}
