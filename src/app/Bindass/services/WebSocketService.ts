import { Injectable } from '@angular/core';
import { Client, IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from './AuthService';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class WebSocketService {

    private stompClient!: Client;
    private connected$ = new BehaviorSubject<boolean>(false);

    constructor(private auth: AuthService) { }

    connect() {
        const token = this.auth.getToken();
        if (!token) {
            console.warn("No token – websocket not connected");
            return;
        }

        // Use STOMP headers instead of putting the token in the URL.
        this.stompClient = new Client({
            // SockJS factory keeps compatibility with the backend endpoint.
            webSocketFactory: () => new SockJS(environment.wsUrl),
            reconnectDelay: 3000,
            connectHeaders: {
                Authorization: `Bearer ${token}`
            }
        });

        this.stompClient.onConnect = () => {
            this.connected$.next(true);
        };

        this.stompClient.onDisconnect = () => {
            this.connected$.next(false);
        };

        this.stompClient.activate();
    }

    isConnected() {
        return this.connected$.asObservable();
    }

    subscribeToRoom(roomId: number, callback: (msg: any) => void) {
        return this.stompClient.subscribe(`/topic/chatroom.${roomId}`, (message: IMessage) => {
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
        this.stompClient?.deactivate();
        this.connected$.next(false);
    }
}
