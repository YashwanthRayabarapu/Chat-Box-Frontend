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
  sending = false;
  loading = false;
  loadingMore = false;
  chatRoomName = '';
  hasMoreMessages = true;

  userSub!: Subscription;
  wsSub!: Subscription;
  roomSub!: StompSubscription | undefined;

  senderId!: string;
  topSequenceNumber = 0;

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
    this.topSequenceNumber = 0;
    this.hasMoreMessages = true;
    this.apiService.getMessages(this.roomId).subscribe({
      next: (msgs: any[]) => {
        this.messages = (msgs || []).map(m => ({
          ...m,
          isMine: m.senderId === this.senderId
        }));
        if (this.messages.length > 0) {
          this.topSequenceNumber = this.messages[0].sequenceNumber;
        }
        this.loading = false;
        setTimeout(() => this.scrollToBottom());
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  loadMoreMessages() {
    if (!this.roomId || this.loadingMore || !this.hasMoreMessages || this.topSequenceNumber <= 0) return;
    this.loadingMore = true;
    const currentScrollHeight = this.scrollContainer.nativeElement.scrollHeight;
    const currentScrollTop = this.scrollContainer.nativeElement.scrollTop;

    this.apiService.getMessagesAfter(this.roomId, this.topSequenceNumber - 1, 50).subscribe({
      next: (msgs: any[]) => {
        const newMessages = (msgs || []).map(m => ({
          ...m,
          isMine: m.senderId === this.senderId
        }));
        if (newMessages.length === 0) {
          this.hasMoreMessages = false;
        } else {
          this.messages = [...newMessages, ...this.messages];
          this.topSequenceNumber = newMessages[0].sequenceNumber;
        }
        this.loadingMore = false;
        // Restore scroll position
        setTimeout(() => {
          const el = this.scrollContainer.nativeElement;
          el.scrollTop = el.scrollHeight - currentScrollHeight;
        }, 50);
      },
      error: () => {
        this.loadingMore = false;
      }
    });
  }

  onScroll() {
    const el = this.scrollContainer.nativeElement;
    if (el.scrollTop === 0) {
      this.loadMoreMessages();
    }
  }

  subscribeRoom(roomId: string) {
    if (this.roomSub) this.roomSub.unsubscribe();
    this.roomSub = this.ws.subscribeToRoom(roomId, msg => {
      this.upsertMessage(msg);
      setTimeout(() => this.scrollToBottom());
    });
  }

  private upsertMessage(message: any) {
    const normalized = {
      ...message,
      isMine: message.senderId === this.senderId
    };
    const existingIndex = this.messages.findIndex(existing =>
      (normalized.uuid && existing.uuid === normalized.uuid) ||
      (normalized.sequenceNumber && existing.sequenceNumber === normalized.sequenceNumber)
    );

    if (existingIndex >= 0) {
      this.messages[existingIndex] = { ...this.messages[existingIndex], ...normalized };
      return;
    }

    this.messages.push(normalized);
  }

  send() {
    const content = this.messageInput.trim();
    if (!content || !this.roomId || this.sending) return;

    this.sending = true;
    this.apiService.sendMessage(this.roomId, content).subscribe({
      next: (response: any) => {
        this.upsertMessage(response);
        this.messageInput = "";
        this.sending = false;
        setTimeout(() => this.scrollToBottom());
      },
      error: (err) => {
        this.sending = false;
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
