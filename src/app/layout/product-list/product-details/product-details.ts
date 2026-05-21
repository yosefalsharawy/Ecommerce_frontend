import { Component, EventEmitter, Input, Output } from '@angular/core';
import { IProduct } from '../../../core/models/product.model';
import { environment } from '../../../environments/environment';
import { RouterLink } from '@angular/router';

import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css',
})
export class ProductDetails {
  @Input() myProduct!: IProduct;
  @Output() addToCart = new EventEmitter<string>();
  staticURL = environment.staticFilesURL;

  onAddToCart() {
    this.addToCart.emit(this.myProduct._id);
  }
}
