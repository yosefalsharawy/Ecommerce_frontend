import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IProduct } from '../../../core/models/product.model';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css',
})
export class ProductDetails {
  @Input() product!: IProduct;
  @Input() isDeleted = false;
  @Input() restoreDisabled = false;
  @Output() edit = new EventEmitter<IProduct>();
  @Output() delete = new EventEmitter<string>();
  @Output() restore = new EventEmitter<string>();
  staticURL = environment.staticFilesURL;

  onEdit() {
    this.edit.emit(this.product);
  }

  onDelete() {
    this.delete.emit(this.product._id);
  }

  onRestore() {
    this.restore.emit(this.product._id);
  }
}
