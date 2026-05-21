import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../core/services/product-service';
import { TestimonialService } from '../../core/services/testimonial-service';
import { CartService } from '../../core/services/cart-service';
import { AuthService } from '../../core/services/auth-service';
import { IProduct } from '../../core/models/product.model';
import { ITestimonial } from '../../core/models/testimonial';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  bestSellers!: IProduct[]
  trendingProducts!: IProduct[]
  seasonalProducts!: IProduct[]
  testimonials!: ITestimonial[]
  isLoading = true;
  staticURL = environment.staticFilesURL;


  constructor(
    private productService: ProductService,
    private testimonialService: TestimonialService,
    private cartService: CartService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.isLoading = true;

    // Load Products
    this.productService.getAllProducts().subscribe({
      next: (res) => {
        const products = res.data || [];
        // Extract seasonal products
        this.seasonalProducts = products.filter(p => p.isSeasonal);
        
        // Simulate best sellers and trending
        this.bestSellers = products.slice(0, 8);
        this.trendingProducts = products.slice(4, 12);
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
      }
    });

    // Load Testimonials
    this.testimonialService.getApprovedTestimonials().subscribe({
      next: (res) => {
        this.testimonials = res.data || [];
      },
      error: (err) => console.error(err)
    });
  }

  getStars(count: number): number[] {
    return Array(Math.floor(count)).fill(0);
  }

  scrollLeft(id: string) {
    const el = document.getElementById(id);
    if (el) el.scrollBy({ left: -300, behavior: 'smooth' });
  }

  scrollRight(id: string) {
    const el = document.getElementById(id);
    if (el) el.scrollBy({ left: 300, behavior: 'smooth' });
  }

  addToCart(product: IProduct) {
    const isGuest = !this.authService.checkedIfLoggedInAndReturnToken();
    const payload = isGuest ? product : product._id;

    this.cartService.addToCart(payload).subscribe({
      next: (res) => {
        // Dynamic update handled via CartService BehaviorSubject
      },
      error: (err) => {
        console.error(err);
      }
    });
  }
}
