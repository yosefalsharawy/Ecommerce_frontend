import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ICartItem } from '../../../core/models/cart.model';
import { environment } from '../../../environments/environment';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-cart-details',
  imports: [RouterLink],
  templateUrl: './cart-details.html',
  styleUrl: './cart-details.css',
})
export class CartDetails {
  @Input() cartItem!: ICartItem;
  @Output() remove = new EventEmitter<string>();
  @Output() increase = new EventEmitter<string>();
  @Output() decrease = new EventEmitter<string>();

  staticURL = environment.staticFilesURL;

  onRemove() {
    this.remove.emit(this.cartItem.product._id);
  }

  onIncrease() {
    this.increase.emit(this.cartItem.product._id);
  }

  onDecrease() {
    this.decrease.emit(this.cartItem.product._id);
  }
}
