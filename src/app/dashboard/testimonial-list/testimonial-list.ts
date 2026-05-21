import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TestimonialService } from '../../core/services/testimonial-service';
import { ITestimonial } from '../../core/models/testimonial';

const SEEN_STORAGE_KEY = 'admin_seen_testimonials';

@Component({
  selector: 'app-testimonial-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './testimonial-list.html',
  styleUrl: './testimonial-list.css',
})
export class TestimonialList implements OnInit {
  testimonials: ITestimonial[] = [];
  isLoading = true;

  // Tab state
  activeTab: 'new' | 'seen' | 'all' = 'new';

  // Seen tracking via localStorage
  private seenIds: Set<string> = new Set();

  constructor(private testimonialService: TestimonialService) {}

  ngOnInit(): void {
    this.loadSeenIds();
    this.loadData();
  }

  // --- LocalStorage helpers ---
  private loadSeenIds(): void {
    try {
      const raw = localStorage.getItem(SEEN_STORAGE_KEY);
      if (raw) {
        const ids: string[] = JSON.parse(raw);
        this.seenIds = new Set(ids);
      }
    } catch {
      this.seenIds = new Set();
    }
  }

  private persistSeenIds(): void {
    localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify([...this.seenIds]));
  }

  // --- Data loading ---
  loadData(): void {
    this.isLoading = true;
    this.testimonialService.getAllTestimonials().subscribe({
      next: (res) => {
        this.testimonials = res.data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  // --- Computed filtered lists ---
  get newTestimonials(): ITestimonial[] {
    return this.testimonials.filter(
      (t) => !this.seenIds.has(t._id),
    );
  }

  get seenTestimonials(): ITestimonial[] {
    return this.testimonials.filter(
      (t) => this.seenIds.has(t._id),
    );
  }

  get currentList(): ITestimonial[] {
    switch (this.activeTab) {
      case 'new':
        return this.newTestimonials;
      case 'seen':
        return this.seenTestimonials;
      default:
        return this.testimonials;
    }
  }

  // --- Tab ---
  switchTab(tab: 'new' | 'seen' | 'all'): void {
    this.activeTab = tab;
  }

  // --- Seen management ---
  isSeen(id: string): boolean {
    return this.seenIds.has(id);
  }

  markAsSeen(id: string): void {
    this.seenIds.add(id);
    this.persistSeenIds();
  }

  markAllAsSeen(): void {
    for (const t of this.currentList) {
      this.seenIds.add(t._id);
    }
    this.persistSeenIds();
  }

  // --- Status actions ---
  updateStatus(id: string, status: 'approved' | 'refused'): void {
    this.testimonialService.updateStatus(id, status).subscribe({
      next: () => {
        // Also mark it as seen when the admin takes action
        this.markAsSeen(id);
        this.loadData();
      },
      error: (err) => console.error(err),
    });
  }

  // --- Helpers ---
  getStars(count: number): number[] {
    return Array(count).fill(0);
  }
}
