import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth-service';
import { ITokenDecoded } from '../../core/models/auth.model';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class Settings implements OnInit {
  user!: ITokenDecoded | null;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.authService.getUserStatus().subscribe((user) => {
      this.user = user;
    });
  }
}
