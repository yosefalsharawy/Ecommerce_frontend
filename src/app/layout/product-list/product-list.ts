import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { IProduct, IProductsRes } from '../../core/models/product.model';
import { ProductService } from '../../core/services/product-service';
import { ProductDetails } from './product-details/product-details';
import { CartService } from '../../core/services/cart-service';
import { ICart } from '../../core/models/cart.model';
import { AuthService } from '../../core/services/auth-service';
import { CommonModule } from '@angular/common';
import { ICategory } from '../../core/models/category.model';
import { CategoryService } from '../../core/services/category-service';

export interface IProductFilters {
  keyword?: string;
  category?: string;
  page?: string | number;
  'price[lte]'?: string | number;
  'price[gt]'?: string | number;
  sort?: string;
  [key: string]: string | number | boolean | null | undefined; // fallback for other query parameters
}

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [ProductDetails, CommonModule],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css',
})
export class ProductList implements OnInit {
  myProducts: IProduct[] = [];
  categories: ICategory[] = [];
  paginationData: Partial<IProductsRes> = {};
  myCart!: ICart;
  isLoading = true;

  currentFilters: IProductFilters = {};

  constructor(
    private _productService: ProductService,
    private _cartService: CartService,
    private _authService: AuthService,
    private _categoryService: CategoryService,
    private _router: Router,
    private _route: ActivatedRoute,
    private _cdr: ChangeDetectorRef,
  ) { }

  ngOnInit(): void {
    // Load categories for filter
    this._categoryService.getAllCategories().subscribe(res => {
      this.categories = res.data || [];
    });

    this._route.queryParams.subscribe(params => {
      this.currentFilters = { ...params };
      this.loadProducts(this.currentFilters);
    });

    if (this._authService.checkedIfLoggedInAndReturnToken()) {
      this._cartService.getCart().subscribe({
        next: (res) => {
          this.myCart = res.data;
        },
        error: (err) => {
          console.error(err);
        },
      });
    }
  }

  loadProducts(params: IProductFilters = {}) {
    this.isLoading = true;
    
    const cleanParams: Record<string, string | number | boolean | readonly (string | number | boolean)[]> = {};
    for (const key in params) {
      const val = params[key];
      if (val !== undefined && val !== null) {
        cleanParams[key] = val as string | number | boolean | readonly (string | number | boolean)[];
      }
    }

    this._productService.getAllProducts(cleanParams).subscribe({
      next: (res) => {
        this.myProducts = res.data;
        this.paginationData = {
          page: res.page,
          totalPages: res.totalPages,
          totalResults: res.totalResults
        };
        this.isLoading = false;
        this._cdr.detectChanges();
      },
      error: () => this.isLoading = false
    });
  }

  // Filter Actions
  onFilterChange(key: string, value: string | number | boolean | null | undefined) {
    const newParams = { ...this.currentFilters, [key]: value, page: 1 };
    if (value === null || value === undefined || value === '') delete newParams[key];
    this._router.navigate([], { queryParams: newParams });
  }

  onPageChange(page: number) {
    this._router.navigate([], { queryParams: { ...this.currentFilters, page } });
  }

  onSearch(event: Event) {
    const keyword = (event.target as HTMLInputElement).value;
    this.onFilterChange('keyword', keyword);
  }

  clearPriceFilters() {
    const newParams: IProductFilters = { ...this.currentFilters, page: 1 };
    delete newParams['price[lte]'];
    delete newParams['price[gt]'];
    this._router.navigate([], { queryParams: newParams });
  }

  clearAllFilters() {
    this._router.navigate([], { queryParams: {} });
  }

  addToCart(productId: string): void {
    const product = this.myProducts.find(p => p._id === productId);
    if (!product) return;

    const isGuest = !this._authService.checkedIfLoggedInAndReturnToken();
    const payload = isGuest ? product : productId;

    this._cartService.addToCart(payload).subscribe({
      next: (res) => {
        this.myCart = res.data;
      },
      error: (err) => {
        console.error(err);
      },
    });
  }
}
