import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { CategoryService } from '../../core/services/category-service';
import { ProductService } from '../../core/services/product-service';
import { SubCategoryService } from '../../core/services/sub-category-service';
import { ICategory } from '../../core/models/category.model';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './category-list.html',
  styleUrl: './category-list.css',
})
export class CategoryList implements OnInit {
  activeTab: 'active' | 'deleted' = 'active';
  categories: ICategory[] = [];
  deletedCategories: ICategory[] = [];
  showModal = false;
  categoryForm: FormGroup;
  editingId: string | null = null;
  isLoading = false;
  isDeletedLoading = false;

  constructor(
    private fb: FormBuilder,
    private categoryService: CategoryService,
    private subCategoryService: SubCategoryService,
    private productService: ProductService,
  ) {
    this.categoryForm = this.fb.group({
      name: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.loadCategories();
    this.loadDeletedCategories();
  }

  loadCategories() {
    this.isLoading = true;
    this.categoryService.getAllCategories().subscribe({
      next: (res) => {
        this.categories = res.data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  loadDeletedCategories() {
    this.isDeletedLoading = true;
    this.categoryService
      .getAllCategories({ isDeleted: 'true', page: '1', limit: '100' })
      .subscribe({
        next: (res) => {
          this.deletedCategories = res.data;
          this.isDeletedLoading = false;
        },
        error: (err) => {
          console.error(err);
          this.isDeletedLoading = false;
        },
      });
  }

  switchTab(tab: 'active' | 'deleted') {
    this.activeTab = tab;
  }

  openModal(category?: ICategory) {
    if (category) {
      this.editingId = category._id;
      this.categoryForm.patchValue({ name: category.name });
    } else {
      this.editingId = null;
      this.categoryForm.reset();
    }
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  submit() {
    if (this.categoryForm.invalid) return;

    const { name } = this.categoryForm.value;
    if (this.editingId) {
      this.categoryService.updateCategory(this.editingId, name).subscribe({
        next: () => {
          this.closeModal();
          this.loadCategories();
        },
        error: (err) => console.error(err),
      });
    } else {
      this.categoryService.addCategory(name).subscribe({
        next: () => {
          this.closeModal();
          this.loadCategories();
        },
        error: (err) => console.error(err),
      });
    }
  }

  deleteCategory(id: string) {
    this.isLoading = true;
    forkJoin({
      subCategories: this.subCategoryService.getAllSubCategories({
        category: id,
        page: '1',
        limit: '1',
      }),
      products: this.productService.getAllProducts({ category: id, page: 1, limit: 1 }),
    }).subscribe({
      next: ({ subCategories, products }) => {
        this.isLoading = false;
        if ((subCategories?.totalResults || 0) > 0) {
          alert(
            'Cannot delete this category because it still contains one or more subcategories. Delete or move those subcategories first.',
          );
          return;
        }

        if ((products?.totalResults || 0) > 0) {
          alert(
            'Cannot delete this category because it still contains one or more products. Delete or reassign those products first.',
          );
          return;
        }

        if (confirm('Are you sure you want to delete this category?')) {
          this.categoryService.deleteCategory(id).subscribe({
            next: () => {
              this.loadCategories();
              this.loadDeletedCategories();
            },
            error: (err) => console.error(err),
          });
        }
      },
      error: (err) => {
        this.isLoading = false;
        console.error(err);
        alert('Unable to verify category dependencies before deletion. Please try again later.');
      },
    });
  }

  onRestoreCategory(id: string) {
    const category = this.deletedCategories.find((item) => item._id === id);
    if (!category) return;

    if (!confirm('Restore this category?')) {
      return;
    }

    this.categoryService.restoreCategory(id, category.name).subscribe({
      next: () => {
        this.loadCategories();
        this.loadDeletedCategories();
      },
      error: (err) => console.error(err),
    });
  }
}
