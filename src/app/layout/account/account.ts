import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth-service';
import { OrderService } from '../../core/services/order-service';
import { ITokenDecoded } from '../../core/models/auth.model';
import { IOrder } from '../../core/models/order.model';
import { Subscription } from 'rxjs';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { TestimonialForm } from '../testimonial-form/testimonial-form';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [DatePipe, RouterLink, CommonModule, TestimonialForm],
  templateUrl: './account.html',
  styleUrl: './account.css',
})
export class Account implements OnInit, OnDestroy {
  user: ITokenDecoded | null = null;
  orders: IOrder[] = [];
  activeTab = 'profile';
  private sub = new Subscription();

  constructor(private _auth: AuthService, private _orderService: OrderService) { }

  ngOnInit() {
    this.sub.add(
      this._auth.getUserStatus().subscribe(user => {
        this.user = user;
      })
    );
    this.loadOrders();
  }

  loadOrders() {
    this.sub.add(
      this._orderService.getOrders().subscribe({
        next: (res) => {
          this.orders = res.data || [];
        },
        error: (err) => console.error(err)
      })
    );
  }

  cancelOrder(id: string) {
    if (confirm('Are you sure you want to cancel this order?')) {
      this.sub.add(
        this._orderService.cancelOrder(id).subscribe({
          next: (res) => {
            const index = this.orders.findIndex(o => o._id === id);
            if (index !== -1 && res.data) {
              this.orders[index] = res.data;
            }
          },
          error: (err) => alert(err.error?.message || 'Error cancelling order')
        })
      );
    }
  }

  requestRefund(id: string) {
    const reason = prompt('Please enter a reason for the refund:');
    if (!reason) return;
    this.sub.add(
      this._orderService.requestRefund(id, reason).subscribe({
        next: (res) => {
          const index = this.orders.findIndex(o => o._id === id);
          if (index !== -1 && res.data) {
            this.orders[index] = res.data;
          }
        },
        error: (err) => alert(err.error?.message || 'Error requesting refund')
      })
    );
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }

  setTab(tab: string) {
    this.activeTab = tab;
  }

  logout() {
    this._auth.logout();
  }
}
