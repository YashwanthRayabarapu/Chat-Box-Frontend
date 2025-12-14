import { Component, OnDestroy, OnInit, ElementRef, ViewChild } from '@angular/core';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { WebSocketService } from '../Bindass/services/WebSocketService';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../Bindass/services/AuthService';
import { StompSubscription } from '@stomp/stompjs';

@Component({
  selector: 'app-chat',
  standalone: true,
  templateUrl: './chat.component.html',
  imports: [CommonModule, FormsModule],
  styleUrls: ['./chat.component.less']
})
export class ChatComponent implements OnInit, OnDestroy {

  @ViewChild("scrollContainer") scrollContainer!: ElementRef;

  roomId = 1;
  messages: any[] = [];
  messageInput = "";

  userSub!: Subscription;
  wsSub!: Subscription;
  roomSub!: StompSubscription;

  senderId!: number | string;

  constructor(
    private auth: AuthService,
    private ws: WebSocketService
  ) { }

  ngOnInit() {
    this.userSub = this.auth.user$.subscribe(user => {
      if (!user) return;

      this.senderId = user.id;

      this.ws.connect();

      this.wsSub = this.ws.isConnected().subscribe(connected => {
        if (connected) {
          this.subscribeRoom(this.roomId);
        }
      });
    });
  }

  subscribeRoom(roomId: number) {
    if (this.roomSub) this.roomSub.unsubscribe();

    this.roomSub = this.ws.subscribeToRoom(roomId, msg => {
      this.messages.push(msg);
      this.scrollToBottom();
    });
  }

  send() {
    const content = this.messageInput.trim();
    if (!content) return;

    const msg = {
      senderId: this.senderId,
      content,
      type: "TEXT",
      chatRoomId: this.roomId,
      metadata: {}
    };

    this.ws.sendMessage(msg);
    this.messageInput = "";
  }

  scrollToBottom() {
    setTimeout(() => {
      this.scrollContainer.nativeElement.scrollTop =
        this.scrollContainer.nativeElement.scrollHeight;
    });
  }

  ngOnDestroy() {
    this.userSub?.unsubscribe();
    this.wsSub?.unsubscribe();
    this.roomSub?.unsubscribe();
  }
}
