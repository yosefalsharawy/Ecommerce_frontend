import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { ICartRes } from '../models/cart.model';
import { IProduct } from '../models/product.model';
import { BehaviorSubject, tap, of, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  constructor(private _http: HttpClient) {}

  private apiURL = environment.apiURL + 'cart';
  private cartData = new BehaviorSubject<ICartRes | null>(null);
  cart$ = this.cartData.asObservable();

  private hasToken(): boolean {
    return !!localStorage.getItem('token');
  }

  private getLocalCart(): ICartRes {
    const local = localStorage.getItem('guest_cart');
    if (local) {
      return JSON.parse(local);
    }
    return {
      message: 'Guest cart',
      data: { _id: 'guest', user: 'guest', items: [], totalPrice: 0, createdAt: '', updatedAt: '' },
    };
  }

  private saveLocalCart(cart: ICartRes) {
    cart.data.totalPrice = cart.data.items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0,
    );
    localStorage.setItem('guest_cart', JSON.stringify(cart));
    this.cartData.next(cart);
  }

  getCart() {
    if (!this.hasToken()) {
      const cart = this.getLocalCart();
      this.cartData.next(cart);
      return of(cart);
    }
    return this._http.get<ICartRes>(this.apiURL).pipe(tap((res) => this.cartData.next(res)));
  }

  addToCart(productOrId: IProduct | string, quantity: number = 1) {
    if (!this.hasToken()) {
      const cart = this.getLocalCart();
      if (typeof productOrId === 'string') {
        console.error('Guest cart requires full product object');
        return of(cart);
      }

      if (productOrId.stock <= 0) {
        alert('This product is out of stock.');
        return of(cart);
      }

      const existing = cart.data.items.find((i) => i.product._id === productOrId._id);
      const newQuantity = (existing?.quantity || 0) + quantity;
      if (newQuantity > productOrId.stock) {
        alert(`Cannot add more than ${productOrId.stock} units of this product to the cart.`);
        return of(cart);
      }

      if (existing) {
        existing.quantity = newQuantity;
      } else {
        cart.data.items.push({
          product: productOrId,
          quantity,
          price: productOrId.price,
          isPriceChanged: false,
        });
      }
      this.saveLocalCart(cart);
      return of(cart);
    }

    const productId = typeof productOrId === 'string' ? productOrId : productOrId._id;
    return this._http
      .post<ICartRes>(this.apiURL, { productId, quantity })
      .pipe(tap((res) => this.cartData.next(res)));
  }

  removeItem(productId: string) {
    if (!this.hasToken()) {
      const cart = this.getLocalCart();
      cart.data.items = cart.data.items.filter((i) => i.product._id !== productId);
      this.saveLocalCart(cart);
      return of(cart);
    }
    return this._http
      .delete<ICartRes>(this.apiURL + '/items', { body: { productId } })
      .pipe(tap((res) => this.cartData.next(res)));
  }

  updateQuantity(productId: string, quantity: number) {
    if (!this.hasToken()) {
      const cart = this.getLocalCart();
      const existing = cart.data.items.find((i) => i.product._id === productId);
      if (!existing) {
        return of(cart);
      }
      if (quantity > existing.product.stock) {
        alert(`Cannot set quantity above available stock (${existing.product.stock}).`);
        return of(cart);
      }
      if (quantity < 1) {
        cart.data.items = cart.data.items.filter((i) => i.product._id !== productId);
      } else {
        existing.quantity = quantity;
      }
      this.saveLocalCart(cart);
      return of(cart);
    }
    return this._http
      .patch<ICartRes>(this.apiURL, { productId, quantity })
      .pipe(tap((res) => this.cartData.next(res)));
  }

  clearCart() {
    if (!this.hasToken()) {
      const cart = this.getLocalCart();
      cart.data.items = [];
      this.saveLocalCart(cart);
      return of(cart);
    }
    return this._http.delete<ICartRes>(this.apiURL).pipe(tap((res) => this.cartData.next(res)));
  }

  mergeGuestCart(): Observable<ICartRes | null> {
    const local = localStorage.getItem('guest_cart');
    if (!local) return of<ICartRes | null>(null);
    const cart: ICartRes = JSON.parse(local);
    if (cart.data.items.length === 0) return of<ICartRes | null>(null);

    const itemsToMerge = cart.data.items.map((i) => ({
      productId: i.product._id,
      quantity: i.quantity,
    }));

    return this._http.post<ICartRes>(this.apiURL + '/merge', { items: itemsToMerge }).pipe(
      tap((res) => {
        localStorage.removeItem('guest_cart');
        this.cartData.next(res);
      }),
    );
  }
}
