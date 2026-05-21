import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { jwtDecode } from 'jwt-decode';
import { BehaviorSubject, tap } from 'rxjs';
import { ILogin, ILoginRes, IRegister, IRegisterRes, ITokenDecoded } from '../models/auth.model';
import { CartService } from './cart-service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor(
    private _http: HttpClient,
    private _router: Router,
  ) { }

  private _cartService = inject(CartService);

  private apiURL = environment.apiURL + 'auth/';
  private tokenStorageKey = 'token';
  private userData = new BehaviorSubject<ITokenDecoded | null>(null);

  register(data: IRegister) {
    return this._http.post<IRegisterRes>(this.apiURL + 'signup', data).pipe(
      tap((res) => {
        this.storeToken(res.token);
        this.getLoggedUser(res.token);
        this._cartService.mergeGuestCart().subscribe();
      }),
    );
  }

  login(data: ILogin) {
    return this._http.post<ILoginRes>(this.apiURL + 'login', data).pipe(
      tap((res) => {
        this.storeToken(res.token);
        this.getLoggedUser(res.token);

        const role = this.decodeToken(res.token).role;
        this._cartService.mergeGuestCart().subscribe({
          complete: () => {
            if (role === 'admin') {
              this._router.navigate(['/dashboard/reports']);
            } else {
              this._router.navigate(['/']);
            }
          }
        });
      }),
    );
  }
  getUserStatus() {
    return this.userData.asObservable();
  }

  logout() {
    this.clearToken();
    this.userData.next(null);
    this._router.navigate(['/login']);
  }

  private clearToken() {
    localStorage.removeItem(this.tokenStorageKey);
  }

  private getLoggedUser(token: string) {
    const decoded = this.decodeToken(token);
    this.userData.next(decoded);
  }
  getTokenFromLocalStorage() {
    return localStorage.getItem(this.tokenStorageKey);
  }

  checkedIfLoggedInAndReturnToken() {
    const token = this.getTokenFromLocalStorage();
    if (token) {
      try {
        const decoded = this.decodeToken(token);
        const exp = decoded.exp * 1000;
        if (Date.now() < exp) {
          return token;
        }
      } catch (e) {
        this.clearToken();
        return null;
      }
    }
    return null;
  }

  checkedIfLoggedIn() {
    const token = this.getTokenFromLocalStorage();
    if (token) {
      try {
        const decoded = this.decodeToken(token);
        const exp = decoded.exp * 1000;
        if (Date.now() < exp) {
          this.userData.next(decoded);
        } else {
          this.logout();
        }
      } catch (e) {
        this.logout();
      }
    } else {
      this.userData.next(null);
    }
  }

  checkedIfLoggedInAndReturnRole() {
    const token = this.getTokenFromLocalStorage();
    if (token) {
      const decoded = this.decodeToken(token);
      const exp = decoded.exp * 1000;
      if (Date.now() < exp) {
        return decoded.role;
      }
    }
    return null;
  }

  private storeToken(token: string) {
    localStorage.setItem(this.tokenStorageKey, token);
  }

  private decodeToken(token: string) {
    return jwtDecode<ITokenDecoded>(token);
  }
}
