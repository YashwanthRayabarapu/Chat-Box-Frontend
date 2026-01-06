import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import {forkJoin, Subject, filter, takeUntil, tap, Observable, finalize, concatMap, switchMap} from 'rxjs';

import { FormDialogComponent } from '../form-dialog/form-dialog.component';
import {ApiService} from "../services/api.service";
import {AuthService} from "../configs/services/AuthService";
import {AuthUser} from "../models/AuthUser";

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [MatIcon],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.less'
})
export class SidebarComponent implements OnInit, OnDestroy {

  users: any[] = [];
  groups: any[] = [];
  recentChats: any[] = [];
  loading = false;

  private destroy$ = new Subject<void>();
  private currentUserId!: string;

  constructor(
    private dialog: MatDialog,
    private apiService: ApiService,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    // Subscribe to logged-in user
    this.auth.user$
      .pipe(
        takeUntil(this.destroy$),
        filter((user): user is AuthUser => !!user),
        tap((user) => {
          this.currentUserId = user.id;

        }),
        switchMap(() => this.loadSidebarData())
      )
      .subscribe();
  }

  loadSidebarData(): Observable<any> {
    this.loading = true;
    return forkJoin([this.getFriends(), this.getChatRooms()])
  }

  getFriends(): Observable<any> {
    return this.apiService.getFriends(this.currentUserId).pipe(
      tap((response) => {
        this.users = response;
      })
    )
  }

  getChatRooms(): Observable<any> {
    return      this.apiService.getUserChatRooms(this.currentUserId).pipe(
      tap((chatRooms) => {
        this.groups = chatRooms.filter((r: any) => r.type === 'GROUP');
        this.recentChats = chatRooms.filter((r: any) => r.type === 'PRIVATE');      })
    )
  }

  openForm(): void {
    this.dialog.open(FormDialogComponent, {
      width: '400px'
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
