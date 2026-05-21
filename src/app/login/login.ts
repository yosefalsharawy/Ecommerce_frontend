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

  loginForm = new FormGroup({
    mobile: new FormControl('', Validators.required),
    password: new FormControl('', Validators.required),
  });

  onLogin() {
    if (this.loginForm.valid) {
      this._authService.login(this.loginForm.value as ILogin).subscribe({
        next: (res) => {
          console.log(res); // check what comes back
        },
        error: (err) => {
          console.log(err);
        },
      });
    }
  }
}
