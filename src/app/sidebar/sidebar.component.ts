import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import {forkJoin, Subject, filter, takeUntil, tap, Observable, finalize, switchMap, catchError, of} from 'rxjs';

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
  errorMessage: string | null = null;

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
    this.errorMessage = null;
    
    return forkJoin({
      friends: this.getFriends(),
      chatRooms: this.getChatRooms()
    }).pipe(
      tap({
        next: () => {
          // Success - data already set in tap operators of individual observables
        },
        error: (error) => {
          console.error('[SidebarComponent] Failed to load sidebar data:', error);
          this.errorMessage = 'Failed to load chats. Please try again.';
        }
      }),
      finalize(() => {
        this.loading = false;
      }),
      catchError((error) => {
        // Return empty result to prevent breaking the stream
        return of({ friends: [], chatRooms: [] });
      })
    );
  }

  getFriends(): Observable<any> {
    return this.apiService.getFriends(this.currentUserId).pipe(
      tap((response) => {
        this.users = response || [];
      }),
      catchError((error) => {
        console.error('[SidebarComponent] Failed to load friends:', error);
        this.users = [];
        return of([]);
      })
    );
  }

  getChatRooms(): Observable<any> {
    return this.apiService.getUserChatRooms(this.currentUserId).pipe(
      tap((chatRooms) => {
        const rooms = chatRooms || [];
        this.groups = rooms.filter((r: any) => r.type === 'GROUP');
        this.recentChats = rooms.filter((r: any) => r.type === 'PRIVATE');
      }),
      catchError((error) => {
        console.error('[SidebarComponent] Failed to load chat rooms:', error);
        this.groups = [];
        this.recentChats = [];
        return of([]);
      })
    );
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
