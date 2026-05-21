import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { forkJoin, map, of, switchMap } from 'rxjs';
import { ProductService } from '../../core/services/product-service';
import { CategoryService } from '../../core/services/category-service';
import { SubCategoryService } from '../../core/services/sub-category-service';
import { IProduct, IProductsRes } from '../../core/models/product.model';
import { ICategory } from '../../core/models/category.model';
import { ISubCategory } from '../../core/models/subCategory.model';
import { ProductDetails } from './product-details/product-details';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ProductDetails],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css',
})
export class ProductList implements OnInit {
  // Tab state
  activeTab: 'active' | 'deleted' = 'active';

  // Active products
  products!: IProduct[];
  paginationData: Partial<IProductsRes> = {};
  currentPage = 1;

  // Deleted products
  deletedProducts: IProduct[] = [];
  deletedPaginationData: Partial<IProductsRes> = {};
  deletedCurrentPage = 1;

  // Lookups
  categories!: ICategory[];
  subCategories!: ISubCategory[];
  filteredSubCategories!: ISubCategory[];

  // Modal
  showProductModal = false;
  productForm: FormGroup;
  selectedFile: File | null = null;
  editingProductId: string | null = null;

  // Loading
  isLoading = false;
  isDeletedLoading = false;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private categoryService: CategoryService,
    private subCategoryService: SubCategoryService,
    private _cdr: ChangeDetectorRef,
  ) {
    this.productForm = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      price: ['', [Validators.required, Validators.min(0)]],
      stock: ['', [Validators.required, Validators.min(0)]],
      category: ['', Validators.required],
      subCategory: [{ value: '', disabled: true }, Validators.required],
      isActive: [true],
      isSeasonal: [false],
    });
  }

  ngOnInit(): void {
    this.loadProducts();
    this.loadDeletedProducts();
    this.loadLookups();

    this.productForm.get('category')?.valueChanges.subscribe((categoryId: string) => {
      const subCatControl = this.productForm.get('subCategory');
      if (categoryId) {
        subCatControl?.enable();
      } else {
        subCatControl?.disable();
      }
      this.productForm.patchValue({ subCategory: '' });
      this.filteredSubCategories = categoryId
        ? this.subCategories.filter(
            (sub) => typeof sub.category === 'object' && sub.category._id === categoryId,
          )
        : [];
    });
  }

  // --- Tab ---
  switchTab(tab: 'active' | 'deleted') {
    this.activeTab = tab;
  }

  loadLookups() {
    this.categoryService.getAllCategories().subscribe((res) => {
      this.categories = res.data || [];
    });

    this.subCategoryService.getAllSubCategories().subscribe((res) => {
      this.subCategories = res.data || [];
    });
  }

  private getRefId(ref: { _id: string } | string | undefined): string | undefined {
    if (!ref) {
      return undefined;
    }
    return typeof ref === 'string' ? ref : ref._id;
  }

  canRestoreProduct(product: IProduct): boolean {
    const subCategory = product.subCategory;
    const categoryId =
      this.getRefId(product.category) ||
      (typeof subCategory.category === 'string' ? subCategory.category : subCategory.category?._id);
    return !!categoryId && !!subCategory._id;
  }

  loadProducts(page: number = 1) {
    this.isLoading = true;
    this.currentPage = page;
    this.productService.getAllProducts({ page, limit: 10 }).subscribe({
      next: (res) => {
        this.products = res.data;
        this.paginationData = {
          page: res.page,
          totalPages: res.totalPages,
          totalResults: res.totalResults,
        };
        this.isLoading = false;
        this._cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  loadDeletedProducts(page: number = 1) {
    this.isDeletedLoading = true;
    this.deletedCurrentPage = page;
    this.productService.getAllProducts({ page, limit: 10, isDeleted: true }).subscribe({
      next: (res) => {
        this.deletedProducts = res.data;
        this.deletedPaginationData = {
          page: res.page,
          totalPages: res.totalPages,
          totalResults: res.totalResults,
        };
        this.isDeletedLoading = false;
        this._cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.isDeletedLoading = false;
      },
    });
  }

  onPageChange(page: number) {
    if (page >= 1 && page <= (this.paginationData.totalPages || 1)) {
      this.loadProducts(page);
    }
  }

  onDeletedPageChange(page: number) {
    if (page >= 1 && page <= (this.deletedPaginationData.totalPages || 1)) {
      this.loadDeletedProducts(page);
    }
  }

  // --- Modal Handlers ---
  openProductModal(product?: IProduct) {
    this.selectedFile = null;
    if (product) {
      this.editingProductId = product._id;
      this.productForm.get('subCategory')?.enable();
      // pre-filter subcategories for the existing category
      this.filteredSubCategories = this.subCategories.filter(
        (sub) => typeof sub.category === 'object' && sub.category._id === product.category._id,
      );
      this.productForm.patchValue({
        name: product.name,
        description: product.description,
        price: product.price,
        stock: product.stock,
        category: product.category._id,
        subCategory: product.subCategory._id,
        isActive: product.isActive,
        isSeasonal: product.isSeasonal,
      });
    } else {
      this.editingProductId = null;
      this.filteredSubCategories = []; // reset
      this.productForm.reset();
      this.productForm.get('subCategory')?.disable();
    }
    this.showProductModal = true;
  }

  closeProductModal() {
    this.showProductModal = false;
  }

  // --- Submissions ---
  onFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
    }
  }

  submitProduct() {
    if (this.productForm.invalid) return;

    const formData = new FormData();
    Object.keys(this.productForm.controls).forEach((key) => {
      formData.append(key, this.productForm.get(key)?.value);
    });

    if (this.selectedFile) {
      formData.append('imgURL', this.selectedFile);
    }

    if (this.editingProductId) {
      this.productService.updateProduct(this.editingProductId, formData).subscribe({
        next: () => {
          this.closeProductModal();
          this.loadProducts(this.currentPage);
        },
        error: (err) => console.error(err),
      });
    } else {
      if (!this.selectedFile) {
        alert('Image is required for new products');
        return;
      }
      this.productService.addProduct(formData).subscribe({
        next: () => {
          this.closeProductModal();
          this.loadProducts(1);
        },
        error: (err) => console.error(err),
      });
    }
  }

  // --- Delete Handler (soft delete) ---
  onDeleteProduct(id: string) {
    if (confirm('Are you sure you want to delete this product?')) {
      this.productService.deleteProduct(id).subscribe({
        next: () => {
          this.loadProducts(this.currentPage);
          this.loadDeletedProducts(this.deletedCurrentPage);
        },
        error: (err) => console.error(err),
      });
    }
  }

  // --- Restore Handler ---
  onRestoreProduct(id: string) {
    const product = this.deletedProducts.find((item) => item._id === id);
    if (!product) return;

    const subCategory = product.subCategory;
    const categoryId =
      this.getRefId(product.category) ||
      (typeof subCategory.category === 'string' ? subCategory.category : subCategory.category?._id);
    const subCategoryId = subCategory._id;
    const subCategoryName = subCategory.name;

    if (!categoryId || !subCategoryId || !subCategoryName) {
      alert('Cannot restore this product because it is missing category or subcategory metadata.');
      return;
    }

    const categoryName = product.category?.name;

    if (!confirm('Restore this product and its category/subcategory?')) {
      return;
    }

    forkJoin([
      this.categoryService.restoreCategory(categoryId, categoryName),
      this.subCategoryService.restoreSubCategory(subCategoryId, subCategoryName, categoryId),
    ])
      .pipe(
        switchMap(() =>
          this.productService.restoreProduct(id, {
            isDeleted: false,
            category: categoryId,
            subCategory: subCategoryId,
          }),
        ),
      )
      .subscribe({
        next: () => {
          this.loadDeletedProducts(this.deletedCurrentPage);
          this.loadProducts(this.currentPage);
        },
        error: (err: HttpErrorResponse) => console.error(err),
      });
  }
}
