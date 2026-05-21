import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin, map, of, switchMap } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { ProductService } from '../../core/services/product-service';
import { SubCategoryService } from '../../core/services/sub-category-service';
import { CategoryService } from '../../core/services/category-service';
import { ISubCategory, ISubCategoriesRes } from '../../core/models/subCategory.model';
import { ICategory, ICategoriesRes } from '../../core/models/category.model';
import { IProductsRes } from '../../core/models/product.model';

@Component({
  selector: 'app-subcategory-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './subcategory-list.html',
  styleUrl: './subcategory-list.css',
})
export class SubCategoryList implements OnInit {
  activeTab: 'active' | 'deleted' = 'active';
  subCategories: ISubCategory[] = [];
  deletedSubCategories: ISubCategory[] = [];
  categories: ICategory[] = [];
  showModal = false;
  subCategoryForm: FormGroup;
  editingId: string | null = null;
  isLoading = false;
  isDeletedLoading = false;

  constructor(
    private fb: FormBuilder,
    private subCategoryService: SubCategoryService,
    private categoryService: CategoryService,
    private productService: ProductService,
  ) {
    this.subCategoryForm = this.fb.group({
      name: ['', Validators.required],
      category: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.loadData();
    this.loadDeletedSubCategories();
  }

  loadData() {
    this.isLoading = true;
    this.subCategoryService.getAllSubCategories().subscribe({
      next: (res: ISubCategoriesRes) => {
        this.subCategories = res.data;
        this.isLoading = false;
      },
      error: (err: HttpErrorResponse) => {
        console.error(err);
        this.isLoading = false;
      },
    });

    this.categoryService.getAllCategories().subscribe({
      next: (res: ICategoriesRes) => (this.categories = res.data),
    });
  }

  loadDeletedSubCategories() {
    this.isDeletedLoading = true;
    this.subCategoryService
      .getAllSubCategories({ isDeleted: 'true', page: 1, limit: 100 })
      .subscribe({
        next: (res: ISubCategoriesRes) => {
          this.deletedSubCategories = res.data;
          this.isDeletedLoading = false;
        },
        error: (err: HttpErrorResponse) => {
          console.error(err);
          this.isDeletedLoading = false;
        },
      });
  }

  switchTab(tab: 'active' | 'deleted') {
    this.activeTab = tab;
  }

  openModal(sub?: ISubCategory) {
    if (sub) {
      this.editingId = sub._id;
      this.subCategoryForm.patchValue({
        name: sub.name,
        category:
          (typeof sub.category === 'object' ? sub.category?._id : sub.category) ||
          sub.categoryId ||
          '',
      });
    } else {
      this.editingId = null;
      this.subCategoryForm.reset();
    }
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  categoryLabel(sub: ISubCategory): string {
    const c = sub.category;
    if (typeof c === 'object' && c) return c.name;
    if (typeof c === 'string' && c) return c;
    return sub.categoryId || 'N/A';
  }

  submit() {
    if (this.subCategoryForm.invalid) return;

    const { name, category } = this.subCategoryForm.value;
    if (this.editingId) {
      this.subCategoryService.updateSubCategory(this.editingId, name, category).subscribe({
        next: () => {
          this.closeModal();
          this.loadData();
        },
        error: (err) => console.error(err),
      });
    } else {
      this.subCategoryService.addSubCategory(name, category).subscribe({
        next: () => {
          this.closeModal();
          this.loadData();
        },
        error: (err) => console.error(err),
      });
    }
  }

  deleteSubCategory(id: string) {
    this.isLoading = true;
    this.productService.getAllProducts({ subCategory: id, page: 1, limit: 1 }).subscribe({
      next: (products: IProductsRes) => {
        this.isLoading = false;
        if ((products?.totalResults || 0) > 0) {
          alert(
            'Cannot delete this subcategory because it still contains one or more products. Delete or reassign those products first.',
          );
          return;
        }
        if (confirm('Are you sure you want to delete this subcategory?')) {
          this.subCategoryService.deleteSubCategory(id).subscribe({
            next: () => {
              this.loadData();
              this.loadDeletedSubCategories();
            },
            error: (err: HttpErrorResponse) => console.error(err),
          });
        }
      },
      error: (err: HttpErrorResponse) => {
        this.isLoading = false;
        console.error(err);
        alert('Unable to verify subcategory dependencies before deletion. Please try again later.');
      },
    });
  }

  onRestoreSubCategory(id: string) {
    const subCategory = this.deletedSubCategories.find((item) => item._id === id);
    if (!subCategory) return;

    const category = subCategory.category;
    const categoryId =
      subCategory.categoryId || (typeof category === 'string' ? category : category?._id);
    const categoryName = typeof category === 'object' ? category?.name : undefined;

    if (!categoryId) {
      alert('Cannot restore this subcategory because it is missing its parent category.');
      return;
    }

    const categoryName$ = of(categoryName);

    if (!confirm('Restore this subcategory and its parent category if needed?')) {
      return;
    }

    categoryName$
      .pipe(
        switchMap((resolvedName) => this.categoryService.restoreCategory(categoryId, resolvedName)),
        switchMap(() =>
          this.subCategoryService.restoreSubCategory(id, subCategory.name, categoryId),
        ),
      )
      .subscribe({
        next: () => {
          this.loadData();
          this.loadDeletedSubCategories();
        },
        error: (err) => console.error(err),
      });
  }
}
