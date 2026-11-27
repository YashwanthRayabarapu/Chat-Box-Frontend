import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { forkJoin, Subject, filter, takeUntil, tap, Observable, finalize, switchMap, catchError, of } from 'rxjs';

import { FormDialogComponent } from '../form-dialog/form-dialog.component';
import { ApiService, ChatRoomDto, UserResponse } from "../services/api.service";
import { AuthService } from "../configs/services/AuthService";
import { AuthUser } from "../models/AuthUser";
import { WebSocketService } from '../configs/services/WebSocketService';
import { NotificationService } from '../services/notification.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [MatIcon, CommonModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.less'
})
export class SidebarComponent implements OnInit, OnDestroy {

  @Output() selectRoom = new EventEmitter<string>();

  users: UserResponse[] = [];
  chatRooms: ChatRoomDto[] = [];
  loading = false;
  errorMessage: string | null = null;
  selectedRoomId: string | null = null;

  private destroy$ = new Subject<void>();
  private currentUserId!: string;

  constructor(
    private dialog: MatDialog,
    private apiService: ApiService,
    private auth: AuthService,
    private ws: WebSocketService,
    private notificationService: NotificationService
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

    // Connect SSE notifications
    this.notificationService.connect();
    this.notificationService.notifications.pipe(takeUntil(this.destroy$)).subscribe(notification => {
      if (notification) {
        console.log('[Notification]', notification);
        // Reload sidebar data when a notification arrives (e.g. new chat room)
        this.loadSidebarData().subscribe();
      }
    });
  }

  loadSidebarData(): Observable<any> {
    this.loading = true;
    this.errorMessage = null;

    return forkJoin({
      friends: this.getFriends(),
      chatRooms: this.getChatRooms()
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
      catchError(() => of({ friends: [], chatRooms: [] }))
    );
  }

  getFriends(): Observable<UserResponse[]> {
    return this.apiService.getFriends(this.currentUserId).pipe(
      tap((response) => {
        this.users = response || [];
      }),
      catchError(() => of([]))
    );
  }

  getChatRooms(): Observable<ChatRoomDto[]> {
    return this.apiService.getUserChatRooms(this.currentUserId).pipe(
      tap((rooms) => {
        this.chatRooms = (rooms || []).map((r: any) => ({
          chatRoomId: r.chatRoomId || r.id,
          name: r.name || 'Chat',
          isGroupChat: r.groupChat ?? r.isGroupChat ?? false,
          lastMessageContent: r.lastMessageContent,
          lastMessageTime: r.lastMessageTime,
          participants: r.participants || []
        }));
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
      next: (room: ChatRoomDto) => {
        this.chatRooms.unshift(room);
        this.selectChatRoom(room.chatRoomId);
      },
      error: (err) => {
        console.error('Failed to create chat:', err);
      }
    });
  }

  openAddFriendForm(): void {
    const dialogRef = this.dialog.open(FormDialogComponent, {
      width: '400px',
      data: { mode: 'friend', friends: this.users }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.type === 'friend') {
        // Reload friends list
        this.loadSidebarData().subscribe();
      }
    });
  }

  openCreateGroupForm(): void {
    const dialogRef = this.dialog.open(FormDialogComponent, {
      width: '500px',
      data: { mode: 'group', friends: this.users }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.type === 'group' && result.room) {
        this.chatRooms.unshift(result.room);
        this.selectChatRoom(result.room.chatRoomId);
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.notificationService.disconnect();
  }
}
