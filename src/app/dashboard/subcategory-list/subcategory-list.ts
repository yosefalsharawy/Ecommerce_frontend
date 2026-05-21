import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { SubCategoryService } from '../../core/services/sub-category-service';
import { CategoryService } from '../../core/services/category-service';
import { ISubCategory } from '../../core/models/subCategory.model';
import { ICategory } from '../../core/models/category.model';

@Component({
  selector: 'app-subcategory-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './subcategory-list.html',
  styleUrl: './subcategory-list.css',
})
export class SubCategoryList implements OnInit {
  subCategories!: ISubCategory[];
  categories!: ICategory[];
  showModal = false;
  subCategoryForm: FormGroup;
  editingId: string | null = null;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private subCategoryService: SubCategoryService,
    private categoryService: CategoryService,
  ) {
    this.subCategoryForm = this.fb.group({
      name: ['', Validators.required],
      category: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.isLoading = true;
    this.subCategoryService.getAllSubCategories().subscribe({
      next: (res) => {
        this.subCategories = res.data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
      },
    });

    this.categoryService.getAllCategories().subscribe({
      next: (res) => (this.categories = res.data),
    });
  }

  openModal(sub?: ISubCategory) {
    if (sub) {
      this.editingId = sub._id;
      this.subCategoryForm.patchValue({
        name: sub.name,
        category: sub.category?._id || sub.categoryId || '',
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
    if (confirm('Are you sure you want to delete this subcategory?')) {
      this.subCategoryService.deleteSubCategory(id).subscribe({
        next: () => this.loadData(),
        error: (err) => console.error(err),
      });
    }
  }
}
