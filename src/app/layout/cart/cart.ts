import { Component, OnInit, OnDestroy } from '@angular/core';
import { CartService } from '../../core/services/cart-service';
import { ICartRes, ICartItem } from '../../core/models/cart.model';
import { RouterLink } from '@angular/router';
import { CartDetails } from './cart-details/cart-details';
import { AsyncPipe } from '@angular/common';
import { Observable, Subscription, tap } from 'rxjs';

@Component({
  selector: 'app-cart',
  imports: [RouterLink, CartDetails, AsyncPipe],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart implements OnInit, OnDestroy {
  constructor(private _cartService: CartService) { }
  cart$!: Observable<ICartRes | null>;
  private snapshot: ICartRes | null = null;
  private subs = new Subscription();

  ngOnInit() {
    this.cart$ = this._cartService.cart$.pipe(
      tap((cart) => (this.snapshot = cart))
    );
    this.subs.add(this._cartService.getCart().subscribe());
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
  }

  getTotal(cart: ICartRes): number {
    return (
      cart?.data?.items?.reduce((sum, item) => sum + item.product.price * item.quantity, 0) ?? 0
    );
  }

  hasPriceChanges(cart: ICartRes): boolean {
    return cart?.data?.items?.some((item: ICartItem) => item.isPriceChanged) ?? false;
  }

  increaseQty(productId: string) {
    const item = this.snapshot?.data?.items?.find((i: ICartItem) => i.product._id === productId);
    if (!item) return;
    this.subs.add(this._cartService.updateQuantity(productId, item.quantity + 1).subscribe());
  }

  decreaseQty(productId: string) {
    const item = this.snapshot?.data?.items?.find((i: ICartItem) => i.product._id === productId);
    if (!item) return;
    if (item.quantity === 1) {
      this.removeItem(productId);
      return;
    }
    this.subs.add(this._cartService.updateQuantity(productId, item.quantity - 1).subscribe());
  }

  removeItem(productId: string) {
    this.subs.add(this._cartService.removeItem(productId).subscribe());
  }

  clearCart() {
    this.subs.add(this._cartService.clearCart().subscribe());
  }
}
