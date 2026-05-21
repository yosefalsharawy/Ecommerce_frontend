import { Component } from '@angular/core';
import { Header } from '../layout/shared/header/header';
import { Footer } from '../layout/shared/footer/footer';
import { Router, RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { IRegister } from '../core/models/auth.model';
import { AuthService } from '../core/services/auth-service';

@Component({
  selector: 'app-sign-up',
  imports: [Header, Footer, RouterLink, ReactiveFormsModule, CommonModule],
  templateUrl: './sign-up.html',
  styleUrl: './sign-up.css',
})
export class SignUp {
  constructor(
    private _authService: AuthService,
    private _router: Router
  ) { }

  errorMessage: string = '';
  isLoading: boolean = false;

  canDeactivate() {
    if (this.signUpForm.dirty) {
      return confirm('Are you sure you want to leave without signup?');
    }
    return true;
  }
  signUpForm = new FormGroup({
    name: new FormControl('', Validators.required),
    mobile: new FormControl('', Validators.required),
    email: new FormControl('', Validators.email),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    gender: new FormControl('', Validators.required),
  });

  onSubmit() {
    if (this.signUpForm.valid) {
      this.errorMessage = '';
      this.isLoading = true;
      this._authService.register(this.signUpForm.value as IRegister).subscribe({
        next: (res) => {
          this.isLoading = false;
          this.signUpForm.reset();
          this._router.navigate(['/']);
        },
        error: (err) => {
          this.isLoading = false;
          const status = err.status;
          const serverMsg = (err.error?.message || err.error?.errors?.[0]?.msg || '').toLowerCase();

          if (status === 409 || serverMsg.includes('exist') || serverMsg.includes('duplicate') || serverMsg.includes('already')) {
            this.errorMessage = 'This account already exists. Try signing in instead.';
          } else if (status === 400 || serverMsg.includes('valid')) {
            this.errorMessage = 'Please double-check your details and try again.';
          } else if (status === 429) {
            this.errorMessage = 'Too many attempts. Please wait a moment and try again.';
          } else if (status === 0 || status === 503 || status === 504) {
            this.errorMessage = 'Unable to connect. Please check your internet and try again.';
          } else if (status >= 500) {
            this.errorMessage = 'Our servers are having a moment. Please try again shortly.';
          } else {
            this.errorMessage = 'Something went wrong. Please try again.';
          }
        },
      });
    } else {
      this.signUpForm.markAllAsTouched();
    }
  }
}
