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
        // Check if user is logged in (token is in httpOnly cookie)
        if (!this.auth.isLoggedIn()) {
            console.warn("User not logged in – websocket not connected");
            return;
        }

        // SockJS automatically sends cookies (including httpOnly auth cookie) with the connection
        // The backend should extract the token from cookies during WebSocket handshake
        this.stompClient = new Client({
            // SockJS factory keeps compatibility with the backend endpoint.
            webSocketFactory: () => {
                // SockJS will automatically include cookies in the connection
                return new SockJS(environment.wsUrl);
            },
            reconnectDelay: 3000,
            // Note: Token is in httpOnly cookie, so we can't set Authorization header here
            // Backend needs to extract token from cookies during WebSocket handshake
            connectHeaders: {}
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

    subscribeToRoom(roomId: string, callback: (msg: any) => void) {
        return this.stompClient.subscribe(`/topic/chatroom.${roomId}`, (message: IMessage) => {
            callback(JSON.parse(message.body));
        });
    }

    subscribeToPresence(callback: (data: any) => void) {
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
        this.stompClient?.deactivate();
        this.connected$.next(false);
    }
}
