import { Component, OnChanges, Input, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { AuthService } from '../configs/services/AuthService';
import { FormDialogComponent } from '../form-dialog/form-dialog.component';
import { JarvisView } from '../main-app/main-app.component';
import { AuthUser } from '../models/AuthUser';

interface ChatRoomItem {
  roomId: string;
  name: string;
  avatar: string | null;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  isGroup: boolean;
  participantIds: string[];
}

interface FriendItem {
  id: string;
  name: string;
  avatar: string | null;
  online: boolean;
}

@Component({
  selector: 'app-jarvis-sidebar',
  standalone: true,
  imports: [CommonModule, FormsModule, FormDialogComponent],
  templateUrl: './jarvis-sidebar.component.html',
  styleUrl: './jarvis-sidebar.component.less'
})
export class JarvisSidebarComponent implements OnChanges {
  @Input() currentUser: AuthUser | null = null;
  @Output() selectRoom = new EventEmitter<{ roomId: string; name: string; avatar: string | null }>();
  @Output() navigate = new EventEmitter<JarvisView>();

  chatRooms: ChatRoomItem[] = [];
  friends: FriendItem[] = [];
  filteredFriends: FriendItem[] = [];
  filteredGroups: ChatRoomItem[] = [];
  friendSearchQuery = '';
  showFriendsGroups = false;
  activeNav: 'chats' | 'friends' | 'settings' = 'chats';
  selectedRoomId: string | null = null;
  showFormDialog = false;
  formDialogMode: 'friend' | 'group' = 'friend';

  constructor(
    private apiService: ApiService,
    private authService: AuthService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['currentUser'] && this.currentUser?.id) {
      this.loadChatRooms();
      this.loadFriends();
    }
  }


  loadChatRooms(): void {
    const user = this.currentUser;
    if (!user) return;
    this.apiService.getUserChatRooms(user.id).subscribe({
      next: (rooms: any[]) => {
        this.chatRooms = rooms.map(room => ({
          roomId: room.chatRoomId || room.roomId || room.id,
          name: room.name || room.roomId,
          avatar: room.avatar || room.participants?.find((p: any) => p.id !== user.id)?.avatarUrl || null,
          lastMessage: room.lastMessageContent || room.lastMessage || 'No messages yet',
          timestamp: room.lastMessageTime || '',
          unreadCount: room.unreadCount || 0,
          isGroup: room.groupChat ?? room.isGroupChat ?? room.isGroup ?? false,
          participantIds: (room.participants || []).map((participant: any) => participant.id)
        }));
        this.onFriendSearchChange();
      },
      error: (err: any) => console.error('[Sidebar] Failed to load chat rooms:', err)
    });
  }

  loadFriends(): void {
    const user = this.currentUser;
    if (!user) return;
    this.apiService.getFriends(user.id).subscribe({
      next: (friends: any[]) => {
        this.friends = friends.map(friend => ({
          id: friend.id,
          name: friend.displayName || friend.username || friend.email || 'Friend',
          avatar: friend.avatarUrl || null,
          online: Boolean(friend.online)
        }));
        this.onFriendSearchChange();
      },
      error: (err: any) => console.error('[Sidebar] Failed to load friends:', err)
    });
  }

  onFriendSearchChange(): void {
    const query = this.friendSearchQuery.trim().toLocaleLowerCase();
    this.filteredFriends = this.friends.filter(friend => !query || friend.name.toLocaleLowerCase().includes(query));
    this.filteredGroups = this.chatRooms.filter(room =>
      room.isGroup && (!query || room.name.toLocaleLowerCase().includes(query))
    );
  }

  onRoomClick(room: ChatRoomItem): void {
    this.activeNav = 'chats';
    this.showFriendsGroups = false;
    this.selectedRoomId = room.roomId;
    this.selectRoom.emit({ roomId: room.roomId, name: room.name, avatar: room.avatar });
  }

  onNavigateTo(view: JarvisView): void {
    this.activeNav = view === 'settings' ? 'settings' : 'chats';
    this.showFriendsGroups = false;
    this.navigate.emit(view);
  }

  onShowFriendsGroups(): void {
    this.activeNav = 'friends';
    this.showFriendsGroups = true;
  }

  onSelectFriend(friend: FriendItem): void {
    const existingRoom = this.chatRooms.find(room =>
      !room.isGroup && room.participantIds.includes(friend.id)
    );
    if (existingRoom) {
      this.selectedRoomId = existingRoom.roomId;
      this.selectRoom.emit({ roomId: existingRoom.roomId, name: friend.name, avatar: friend.avatar });
      return;
    }

    this.apiService.createPrivateChat(friend.id).subscribe({
      next: (room: any) => {
        const roomId = room.chatRoomId || room.roomId || room.id;
        this.selectedRoomId = roomId;
        this.loadChatRooms();
        this.selectRoom.emit({ roomId, name: friend.name, avatar: friend.avatar });
      },
      error: (err: any) => console.error('[Sidebar] Failed to open friend chat:', err)
    });
  }

  openAddFriendDialog(): void {
    this.formDialogMode = 'friend';
    this.showFormDialog = true;
  }

  openCreateGroupDialog(): void {
    this.formDialogMode = 'group';
    this.showFormDialog = true;
  }

  onDialogClosed(success: boolean): void {
    this.showFormDialog = false;
    if (success) {
      this.loadChatRooms();
      this.loadFriends();
    }
  }

  onLogout(): void {
    this.authService.logout();
  }

  getInitials(name: string): string {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  formatTime(timestamp: string): string {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'now';
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays < 7) return `${diffDays}d`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
}
