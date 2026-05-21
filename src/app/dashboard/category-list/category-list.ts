import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoryService } from '../../core/services/category-service';
import { ICategory } from '../../core/models/category.model';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './category-list.html',
  styleUrl: './category-list.css',
})
export class CategoryList implements OnInit {
  categories!: ICategory[];
  showModal = false;
  categoryForm: FormGroup;
  editingId: string | null = null;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private categoryService: CategoryService,
  ) {
    this.categoryForm = this.fb.group({
      name: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.loadCategories();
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
    if (confirm('Are you sure you want to delete this category?')) {
      this.categoryService.deleteCategory(id).subscribe({
        next: () => this.loadCategories(),
        error: (err) => console.error(err),
      });
    }
  }
}
