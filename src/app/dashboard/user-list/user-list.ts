import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../core/services/user-service';
import { IUser, IUsersRes } from '../../core/models/user.model';
import { HttpErrorResponse } from '@angular/common/http';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule],
  templateUrl: './user-list.html',
  styleUrl: './user-list.css',
})
export class UserList implements OnInit {
  users!: IUser[];
  paginationData!: Partial<IUsersRes>;
  isLoading = true;
  errorMsg = '';
  currentPage = 1;
  searchQuery = '';
  private searchSubject = new Subject<string>();

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.searchSubject.pipe(debounceTime(400), distinctUntilChanged()).subscribe((query) => {
      this.loadUsers(1, query);
    });

    this.loadUsers();
  }

  ngOnDestroy(): void {
    this.searchSubject.complete();
  }

  loadUsers(page: number = 1, search: string = this.searchQuery) {
    this.isLoading = true;
    this.errorMsg = '';
    this.currentPage = page;

    const params: Record<string, string> = {
      page: page.toString(),
    };
    if (search.trim()) {
      params['keyword'] = search.trim();
    }

    this.userService.getAllUsers(params).subscribe({
      next: (res) => {
        this.users = res.data;
        this.paginationData = {
          page: res.page,
          totalPages: res.totalPages,
          totalResults: res.totalResults,
        };
        this.isLoading = false;
      },
      error: (err: HttpErrorResponse) => {
        console.error(err);
        this.errorMsg = 'Failed to load customers. Please ensure you are logged in as admin.';
        this.isLoading = false;
      },
    });
  }

  onSearch(query: string) {
    this.searchQuery = query;
    this.searchSubject.next(query);
  }

  onPageChange(page: number) {
    if (page >= 1 && page <= (this.paginationData.totalPages || 1)) {
      this.loadUsers(page);
    }
  }

  getAvatarColor(name: string): string {
    const colors = ['#10b981', '#6366f1', '#f59e0b', '#ef4444', '#3b82f6', '#ec4899'];
    return colors[name.charCodeAt(0) % colors.length];
  }
}
