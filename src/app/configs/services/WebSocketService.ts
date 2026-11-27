import { Injectable } from '@angular/core';
import { Client, IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { BehaviorSubject } from 'rxjs';
import { ApiService } from '../../services/api.service';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class WebSocketService {

    private stompClient!: Client;
    private connected$ = new BehaviorSubject<boolean>(false);
    private activationRequested = false;

    constructor(
        private apiService: ApiService
    ) { }

    /**
     * Connect to the WebSocket. Call only after confirming the user is authenticated.
     */
    connect() {
        // If already connected, skip
        if (this.stompClient?.connected || this.activationRequested) {
            return;
        }
        this.activationRequested = true;

        // SockJS automatically sends cookies (including httpOnly auth cookie) with the connection
        this.stompClient = new Client({
            webSocketFactory: () => {
                return new SockJS(environment.wsUrl);
            },
            reconnectDelay: 3000,
            connectHeaders: {}
        });

        this.stompClient.onConnect = () => {
            this.connected$.next(true);
            // Set user online via REST API
            this.apiService.setPresence(true).subscribe({
                error: (err: any) => console.warn('[WS] Failed to set presence online:', err)
            });
        };

        this.stompClient.onDisconnect = () => {
            this.connected$.next(false);
            this.setOffline();
        };

        this.stompClient.onStompError = (frame: any) => {
            console.error('[STOMP] Error:', frame.headers['message']);
            console.error('[STOMP] Details:', frame.body);
        };

        this.stompClient.activate();
    }

    isConnected() {
        return this.connected$.asObservable();
    }

    subscribeToRoom(roomId: string, callback: (msg: any) => void) {
        if (!this.stompClient || !this.stompClient.connected) return;
        return this.stompClient.subscribe(`/topic/chatroom.${roomId}`, (message: IMessage) => {
            callback(JSON.parse(message.body));
        });
    }

    subscribeToPresence(callback: (data: any) => void) {
        if (!this.stompClient || !this.stompClient.connected) return;
        return this.stompClient.subscribe(`/topic/presence`, (message: IMessage) => {
            callback(JSON.parse(message.body));
        });
    }

    sendMessage(chatMessage: any) {
        if (!this.stompClient || !this.stompClient.connected) return;

        this.stompClient.publish({
            destination: '/app/chat.send',
            body: JSON.stringify(chatMessage)
        });
    }

    disconnect() {
        this.setOffline();
        this.stompClient?.deactivate();
        this.activationRequested = false;
        this.connected$.next(false);
    }

    private setOffline(): void {
        this.apiService.setPresence(false).subscribe({
            error: (err: any) => console.warn('[WS] Failed to set presence offline:', err)
        });
    }
}
