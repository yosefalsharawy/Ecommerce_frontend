import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TestimonialService } from '../../core/services/testimonial-service';
import { ITestimonial } from '../../core/models/testimonial';

@Component({
  selector: 'app-testimonial-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './testimonial-form.html',
  styleUrl: './testimonial-form.css'
})
export class TestimonialForm implements OnInit {
  testimonialForm: FormGroup;
  isSubmitting = false;
  successMsg = '';
  myReview: ITestimonial | null = null;
  isLoading = true;

  constructor(private fb: FormBuilder, private testimonialService: TestimonialService) {
    this.testimonialForm = this.fb.group({
      comment: ['', [Validators.required, Validators.minLength(10)]],
      stars: [5, [Validators.required, Validators.min(1), Validators.max(5)]]
    });
  }

  ngOnInit() {
    this.loadMyReview();
  }

  loadMyReview() {
    this.isLoading = true;
    this.testimonialService.getMyReview().subscribe({
      next: (res) => {
        this.myReview = res.data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
      }
    });
  }

  setStars(count: number) {
    this.testimonialForm.patchValue({ stars: count });
  }

  submit() {
    if (this.testimonialForm.invalid) return;

    this.isSubmitting = true;
    const { comment, stars } = this.testimonialForm.value;

    this.testimonialService.addReview(comment, stars).subscribe({
      next: () => {
        this.successMsg = 'Thank you! Your review has been sent for approval.';
        this.testimonialForm.reset({ stars: 5 });
        this.isSubmitting = false;
        this.loadMyReview();
        setTimeout(() => this.successMsg = '', 5000);
      },
      error: (err) => {
        console.error(err);
        this.isSubmitting = false;
      }
    });
  }
}
