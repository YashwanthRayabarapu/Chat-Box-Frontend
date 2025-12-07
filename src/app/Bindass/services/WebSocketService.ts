import { Injectable } from '@angular/core';
import { Client, IMessage, Stomp } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from './AuthService';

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

        const socket = new SockJS(
            `http://localhost:8080/chatBox?token=${token}`
        );

        this.stompClient = Stomp.over(socket);
        this.stompClient.reconnectDelay = 3000;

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
