import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductService } from '../../../core/services/product-service';
import { CartService } from '../../../core/services/cart-service';
import { AuthService } from '../../../core/services/auth-service';
import { IProduct } from '../../../core/models/product.model';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-product-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './product-page.html',
  styleUrl: './product-page.css'
})
export class ProductPage implements OnInit {
  product!: IProduct;
  isLoading = true;
  staticURL = environment.staticFilesURL;
  quantity = 1;
  selectedTab = 'desc';

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private cartService: CartService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const slug = params['slug'];
      if (slug) {
        this.loadProduct(slug);
      }
    });
  }

  loadProduct(slug: string) {
    this.isLoading = true;
    this.quantity = 1; // Reset quantity on product change
    this.productService.getProductBySlug(slug).subscribe({
      next: (res) => {
        this.product = res.data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
      }
    });
  }

  incrementQty() {
    if (this.product && this.quantity < this.product.stock) {
      this.quantity++;
    }
  }

  decrementQty() {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  selectTab(tab: string) {
    this.selectedTab = tab;
  }

  addToCart() {
    if (!this.product) return;

    const isGuest = !this.authService.checkedIfLoggedInAndReturnToken();
    const payload = isGuest ? this.product : this.product._id;

    this.cartService.addToCart(payload, this.quantity).subscribe({
      next: (res) => {
        // Dynamic update handled via CartService BehaviorSubject
      },
      error: (err) => {
        console.error(err);
      }
    });
  }
}
