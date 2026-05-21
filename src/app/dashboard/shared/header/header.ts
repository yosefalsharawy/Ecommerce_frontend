import { Component, OnInit, OnDestroy } from '@angular/core';
import { AuthService } from '../../../core/services/auth-service';
import { ITokenDecoded } from '../../../core/models/auth.model';
import { Subscription } from 'rxjs';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header implements OnInit, OnDestroy {
  user: ITokenDecoded | null = null;
  private sub = new Subscription();

  constructor(private _auth: AuthService) {}

  ngOnInit() {
    this.sub.add(
      this._auth.getUserStatus().subscribe(user => {
        this.user = user;
      })
    );
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }

  logout() {
    this._auth.logout();
  }
}
