import { Component, Input, OnDestroy, OnInit, ElementRef, ViewChild, OnChanges, SimpleChanges } from '@angular/core';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { WebSocketService } from '../configs/services/WebSocketService';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../configs/services/AuthService';
import { ApiService } from '../services/api.service';
import { StompSubscription } from '@stomp/stompjs';

@Component({
  selector: 'app-chat',
  standalone: true,
  templateUrl: './chat.component.html',
  imports: [CommonModule, FormsModule],
  styleUrls: ['./chat.component.less']
})
export class ChatComponent implements OnInit, OnDestroy, OnChanges {

  @ViewChild("scrollContainer") scrollContainer!: ElementRef;
  @Input() roomId: string | null = null;

  messages: any[] = [];
  messageInput = "";
  loading = false;
  chatRoomName = '';

  userSub!: Subscription;
  wsSub!: Subscription;
  roomSub!: StompSubscription;

  senderId!: string;

  constructor(
    private auth: AuthService,
    private ws: WebSocketService,
    private apiService: ApiService
  ) { }

  ngOnInit() {
    this.userSub = this.auth.user$.subscribe(user => {
      if (!user) return;
      this.senderId = user.id;
      this.ws.connect();
      this.wsSub = this.ws.isConnected().subscribe(connected => {
        if (connected && this.roomId) {
          this.subscribeRoom(this.roomId);
        }
      });
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['roomId'] && this.roomId) {
      this.loadMessages();
    }
  }

  loadMessages() {
    if (!this.roomId) return;
    this.loading = true;
    this.messages = [];
    this.apiService.getMessages(this.roomId).subscribe({
      next: (msgs: any[]) => {
        this.messages = (msgs || []).map(m => ({
          ...m,
          isMine: m.senderId === this.senderId
        }));
        this.loading = false;
        setTimeout(() => this.scrollToBottom());
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  subscribeRoom(roomId: string) {
    if (this.roomSub) this.roomSub.unsubscribe();
    this.roomSub = this.ws.subscribeToRoom(roomId, msg => {
      // Avoid duplicates
      const exists = this.messages.find(m => m.uuid === msg.uuid);
      if (!exists) {
        msg.isMine = msg.senderId === this.senderId;
        this.messages.push(msg);
        setTimeout(() => this.scrollToBottom());
      }
    });
  }

  send() {
    const content = this.messageInput.trim();
    if (!content || !this.roomId) return;

    const msg = {
      senderId: this.senderId,
      content,
      type: "TEXT",
      chatRoomId: this.roomId,
      metadata: {}
    };

    // Send via REST API (more reliable than WebSocket for initial send)
    this.apiService.sendMessage(this.roomId, content).subscribe({
      next: (response: any) => {
        response.isMine = true;
        this.messages.push(response);
        this.messageInput = "";
        setTimeout(() => this.scrollToBottom());
      },
      error: (err) => {
        console.error('Failed to send message:', err);
      }
    });
  }

  onKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.send();
    }
  }

  scrollToBottom() {
    setTimeout(() => {
      const el = this.scrollContainer.nativeElement;
      if (el) {
        el.scrollTop = el.scrollHeight;
      }
    }, 50);
  }

  formatTime(timestamp: string): string {
    if (!timestamp) return '';
    try {
      const date = new Date(timestamp);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  }

  ngOnDestroy() {
    this.userSub?.unsubscribe();
    this.wsSub?.unsubscribe();
    this.roomSub?.unsubscribe();
  }
}
