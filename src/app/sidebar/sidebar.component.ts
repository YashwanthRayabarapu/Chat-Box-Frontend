import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { forkJoin, Subject, filter, takeUntil, tap, Observable, finalize, switchMap, catchError, of } from 'rxjs';

import { FormDialogComponent } from '../form-dialog/form-dialog.component';
import { ApiService } from "../services/api.service";
import { AuthService } from "../configs/services/AuthService";
import { AuthUser } from "../models/AuthUser";
import { WebSocketService } from '../configs/services/WebSocketService';

export interface ChatRoomInfo {
  chatRoomId: string;
  name: string;
  isGroupChat: boolean;
  lastMessageContent?: string;
  lastMessageTime?: string;
  participants?: any[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [MatIcon, CommonModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.less'
})
export class SidebarComponent implements OnInit, OnDestroy {

  @Output() selectRoom = new EventEmitter<string>();

  users: any[] = [];
  chatRooms: ChatRoomInfo[] = [];
  loading = false;
  errorMessage: string | null = null;
  selectedRoomId: string | null = null;

  private destroy$ = new Subject<void>();
  private currentUserId!: string;

  constructor(
    private dialog: MatDialog,
    private apiService: ApiService,
    private auth: AuthService,
    private ws: WebSocketService
  ) {}

  ngOnInit(): void {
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

    // Listen for presence updates
    this.ws.connect();
    this.ws.isConnected().pipe(takeUntil(this.destroy$)).subscribe(connected => {
      if (connected) {
        this.ws.subscribeToPresence((data: any) => {
          // Update online status of users
          this.users.forEach(u => {
            if (u.id === data.userId) {
              u.online = data.online;
            }
          });
        });
      }
    });
  }

  loadSidebarData(): Observable<any> {
    this.loading = true;
    this.errorMessage = null;

    return forkJoin({
      friends: this.getFriends(),
      chatRooms: this.getChatRooms(),
      allUsers: this.getAllUsers()
    }).pipe(
      tap({
        error: (error) => {
          console.error('[SidebarComponent] Failed to load sidebar data:', error);
          this.errorMessage = 'Failed to load chats. Please try again.';
        }
      }),
      finalize(() => {
        this.loading = false;
      }),
      catchError(() => of({ friends: [], chatRooms: [], allUsers: [] }))
    );
  }

  getFriends(): Observable<any> {
    return this.apiService.getFriends(this.currentUserId).pipe(
      tap((response) => {
        this.users = response || [];
      }),
      catchError(() => of([]))
    );
  }

  getChatRooms(): Observable<any> {
    return this.apiService.getUserChatRooms(this.currentUserId).pipe(
      tap((rooms) => {
        this.chatRooms = (rooms || []).map((r: any) => ({
          chatRoomId: r.chatRoomId || r.id,
          name: r.name || 'Chat',
          isGroupChat: r.isGroupChat || false,
          lastMessageContent: r.lastMessageContent,
          lastMessageTime: r.lastMessageTime,
          participants: r.participants || []
        }));
      }),
      catchError(() => of([]))
    );
  }

  getAllUsers(): Observable<any> {
    return this.apiService.getAllUsers().pipe(
      tap((allUsers) => {
        // Merge online status from all users into friends list
        const userMap: { [key: string]: boolean } = {};
        (allUsers || []).forEach((u: any) => {
          userMap[u.id] = u.online;
        });
        this.users.forEach(u => {
          if (userMap[u.id] !== undefined) {
            u.online = userMap[u.id];
          }
        });
      }),
      catchError(() => of([]))
    );
  }

  selectChatRoom(roomId: string): void {
    this.selectedRoomId = roomId;
    this.selectRoom.emit(roomId);
  }

  startChatWithUser(userId: string): void {
    this.apiService.createPrivateChat(userId).subscribe({
      next: (room: any) => {
        this.chatRooms.unshift(room);
        this.selectChatRoom(room.chatRoomId);
      },
      error: (err) => {
        console.error('Failed to create chat:', err);
      }
    });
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
