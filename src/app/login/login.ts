import { Component } from '@angular/core';
import { Header } from '../layout/shared/header/header';
import { Footer } from '../layout/shared/footer/footer';
import { RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/services/auth-service';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ILogin } from '../core/models/auth.model';

@Component({
  selector: 'app-login',
  imports: [Header, Footer, RouterOutlet, ReactiveFormsModule, RouterLink, CommonModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  constructor(private _authService: AuthService) { }

  errorMessage: string = '';
  isLoading: boolean = false;

  loginForm = new FormGroup({
    mobile: new FormControl('', Validators.required),
    password: new FormControl('', Validators.required),
  });

  onLogin() {
    if (this.loginForm.valid) {
      this.errorMessage = '';
      this.isLoading = true;
      this._authService.login(this.loginForm.value as ILogin).subscribe({
        next: (res) => {
          this.isLoading = false;
        },
        error: (err) => {
          this.isLoading = false;
          const status = err.status;
          const serverMsg = (err.error?.message || err.error?.errors?.[0]?.msg || '').toLowerCase();

          if (status === 401 || serverMsg.includes('password') || serverMsg.includes('incorrect') || serverMsg.includes('invalid')) {
            this.errorMessage = 'Incorrect mobile number or password. Please try again.';
          } else if (status === 404 || serverMsg.includes('not found') || serverMsg.includes('not exist')) {
            this.errorMessage = 'No account found with this mobile number. Try signing up.';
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
      this.loginForm.markAllAsTouched();
    }
  }
}
