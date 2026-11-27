import { Component, DestroyRef, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { JarvisSidebarComponent } from "../jarvis-sidebar/jarvis-sidebar.component";
import { JarvisRightPanelComponent } from "../jarvis-right-panel/jarvis-right-panel.component";
import { ChatComponent } from "../chat/chat.component";
import { SettingsPanelComponent } from "../settings-panel/settings-panel.component";
import { AuthService } from "../configs/services/AuthService";
import { ApiService } from "../services/api.service";
import { AuthUser } from "../models/AuthUser";
import { WebSocketService } from "../configs/services/WebSocketService";

export type JarvisView = 'chat' | 'settings';

@Component({
  selector: 'app-main-app',
  standalone: true,
  imports: [CommonModule, JarvisSidebarComponent, JarvisRightPanelComponent, ChatComponent, SettingsPanelComponent],
  templateUrl: './main-app.component.html',
  styleUrl: './main-app.component.less'
})
export class MainAppComponent implements OnInit {
  selectedRoomId: string | null = null;
  currentView: JarvisView = 'chat';
  selectedParticipantName = '';
  selectedParticipantAvatar: string | null = null;
  currentUser: AuthUser | null = null;

  constructor(
    private authService: AuthService,
    private apiService: ApiService,
    private webSocketService: WebSocketService,
    private destroyRef: DestroyRef
  ) {}

  ngOnInit(): void {
    this.authService.user$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(user => {
        this.currentUser = user;
        if (user) this.webSocketService.connect();
      });
  }

  onRoomSelected(roomId: string, participantName?: string, avatar?: string | null): void {
    this.selectedRoomId = roomId;
    this.selectedParticipantName = participantName || '';
    this.selectedParticipantAvatar = avatar || null;
    this.currentView = 'chat';
  }

  onNavigate(view: JarvisView): void {
    this.currentView = view;
  }

}
