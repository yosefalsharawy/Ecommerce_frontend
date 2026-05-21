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
      this._authService.register(this.signUpForm.value as IRegister).subscribe({
        next: (res) => {
          this.signUpForm.reset();
          this._router.navigate(['/']);
        },
        error: (err) => {
          console.log(err);
        },
      });
    } else {
      this.signUpForm.markAllAsTouched();
    }
  }
}
