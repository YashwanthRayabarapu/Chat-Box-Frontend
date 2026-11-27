import { Component, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { AuthService } from '../configs/services/AuthService';
import { WebSocketService } from '../configs/services/WebSocketService';
import { Subscription, take } from 'rxjs';

interface SearchResult {
  id: string;
  username: string;
  avatar: string | null;
  isOnline: boolean;
  type: 'user' | 'team';
}

@Component({
  selector: 'app-visual-search-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './visual-search-panel.component.html',
  styleUrl: './visual-search-panel.component.less'
})
export class VisualSearchPanelComponent implements OnInit, OnDestroy {
  @Output() selectRoom = new EventEmitter<{ roomId: string; name: string; avatar: string | null }>();

  searchQuery = '';
  allUsers: SearchResult[] = [];
  filteredUsers: SearchResult[] = [];
  loading = false;
  private presenceConnectionSub?: Subscription;
  private presenceSub?: { unsubscribe(): void };

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    private webSocketService: WebSocketService
  ) {}

  ngOnInit(): void {
    this.loadUsers();
    this.presenceConnectionSub = this.webSocketService.isConnected().subscribe(connected => {
      if (!connected) {
        this.presenceSub?.unsubscribe();
        this.presenceSub = undefined;
        return;
      }
      if (!this.presenceSub) {
        this.presenceSub = this.webSocketService.subscribeToPresence((event: any) => {
          const user = this.allUsers.find(candidate => candidate.id === event.userId);
          if (user) {
            user.isOnline = Boolean(event.online);
            this.allUsers = [...this.allUsers];
            this.onSearchChange();
          }
        });
      }
    });
  }

  loadUsers(): void {
    this.loading = true;
    this.apiService.getAllUsers().subscribe({
      next: (users: any[]) => {
        this.allUsers = users.map((user: any) => ({
          id: user.id,
          username: user.displayName || user.username || user.email || 'User',
          avatar: user.avatarUrl || user.avatar || null,
          isOnline: Boolean(user.online ?? user.isOnline),
          type: 'user' as const
        }));
        this.filteredUsers = this.allUsers;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('[Search] Failed to load users:', err);
        this.loading = false;
      }
    });
  }

  onSearchChange(): void {
    const query = this.searchQuery.toLowerCase().trim();
    if (!query) {
      this.filteredUsers = this.allUsers;
      return;
    }
    this.filteredUsers = this.allUsers.filter(user =>
      user.username.toLowerCase().includes(query)
    );
  }

  onSelectUser(user: SearchResult): void {
    // Start a chat with this user by opening existing chat or creating private chat
    this.authService.user$.pipe(take(1)).subscribe(currentUser => {
      if (!currentUser) return;
      this.apiService.getUserChatRooms(currentUser.id).subscribe({
        next: (rooms: any[]) => {
          // Check if a chat room already exists with this user
          const existingRoom = rooms.find((room: any) =>
            room.participants?.some((p: any) => p.id === user.id)
          );
          if (existingRoom) {
            this.selectRoom.emit({
              roomId: existingRoom.chatRoomId || existingRoom.roomId,
              name: user.username,
              avatar: user.avatar
            });
          } else {
            // Create a private chat room with this user
            this.apiService.createPrivateChat(user.id).subscribe({
              next: (room: any) => {
                this.selectRoom.emit({
                  roomId: room.chatRoomId || room.roomId,
                  name: user.username,
                  avatar: user.avatar
                });
              },
              error: (err: any) => console.error('Failed to create private chat:', err)
            });
          }
        },
        error: (err: any) => console.error('Failed to load chat rooms:', err)
      });
    });
  }

  getInitials(name: string): string {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  ngOnDestroy(): void {
    this.presenceConnectionSub?.unsubscribe();
    this.presenceSub?.unsubscribe();
  }
}
