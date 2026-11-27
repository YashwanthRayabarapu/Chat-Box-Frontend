import { Component, OnInit } from '@angular/core';
import {MatIcon} from "@angular/material/icon";
import { AuthService } from '../configs/services/AuthService';
import { AuthUser } from '../models/AuthUser';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    MatIcon,
    CommonModule
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.less'
})
export class HeaderComponent implements OnInit {
  currentUser: AuthUser | null = null;

  constructor(public auth: AuthService) {}

  ngOnInit(): void {
    this.auth.user$.subscribe(user => {
      this.currentUser = user;
    });
  }

  logout(): void {
    this.auth.logout();
  }

  get displayName(): string {
    return this.currentUser?.displayName || this.currentUser?.username || 'User';
  }

  get avatarUrl(): string | null {
    return this.currentUser?.avatarUrl || null;
  }
}
