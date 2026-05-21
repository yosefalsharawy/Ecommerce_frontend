import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart-service';
import { OrderService } from '../../core/services/order-service';
import { ICartRes } from '../../core/models/cart.model';
import { Subscription } from 'rxjs';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout implements OnInit, OnDestroy {
  checkoutForm!: FormGroup;
  cart: ICartRes | null = null;
  private subs = new Subscription();
  isSubmitting = false;
  orderPlaced = false;
  staticURL = environment.staticFilesURL;

  constructor(
    private fb: FormBuilder,
    private _cartService: CartService,
    private _orderService: OrderService,
    private _router: Router
  ) { }

  ngOnInit() {
    this.checkoutForm = this.fb.group({
      address: ['', [Validators.required, Validators.minLength(10)]],
      phone: ['', [Validators.required, Validators.pattern('^01[0125][0-9]{8}$')]]
    });

    this.subs.add(
      this._cartService.cart$.subscribe((c) => {
        this.cart = c;
      })
    );
    this.subs.add(this._cartService.getCart().subscribe());
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
  }

  get f() {
    return this.checkoutForm.controls;
  }

  getTotal(): number {
    if (!this.cart) return 0;
    return this.cart.data.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  }

  onSubmit() {
    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      return;
    }

    if (!this.cart || this.cart.data.items.length === 0) return;

    this.isSubmitting = true;
    const { address, phone } = this.checkoutForm.value;

    this.subs.add(
      this._orderService.placeOrder(address, phone).subscribe({
        next: (res) => {
          this.isSubmitting = false;
          this.orderPlaced = true;
          this._cartService.getCart().subscribe();
          setTimeout(() => {
            this._router.navigate(['/account']);
          }, 3000);
        },
        error: (err) => {
          console.error(err);
          this.isSubmitting = false;
        }
      })
    );
  }
}
