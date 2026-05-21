import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth-service';
import { CartService } from '../../../core/services/cart-service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header implements OnInit {
  userName = '';
  role = '';
  cartCount = 0;

  constructor(
    private _authService: AuthService,
    private _cartService: CartService,
    private _router: Router
  ) { }

  ngOnInit(): void {
    this._authService.getUserStatus().subscribe({
      next: (data) => {
        if (data) {
          this.userName = data.name;
          this.role = data.role;
        } else {
          this.userName = '';
          this.role = '';
        }
      },
    });

    // Subscribing to cart updates dynamically
    this._cartService.cart$.subscribe({
      next: (res) => {
        this.cartCount = res?.data?.items?.length || 0;
      }
    });

    // Initial load
    this._cartService.getCart().subscribe();
  }

  logout() {
    this._authService.logout();
  }

  onSearch(event: Event) {
    const keyword = (event.target as HTMLInputElement).value;
    if (keyword.trim()) {
      this._router.navigate(['/product'], { queryParams: { keyword } });
    } else {
      this._router.navigate(['/product']);
    }
  }
}
