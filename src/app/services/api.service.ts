import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {environment} from "../environments/environment";

export interface ChatMessageResponse {
  uuid: string;
  chatRoomId: string;
  senderId: string;
  senderName: string;
  content: string;
  type: string;
  sequenceNumber: number;
  timestamp: string;
}

export interface ChatRoomDto {
  chatRoomId: string;
  name: string;
  groupChat?: boolean;
  isGroupChat: boolean;
  createdAt?: string;
  lastMessageId?: string;
  lastMessageContent?: string;
  lastMessageTime?: string;
  participants?: ChatParticipant[];
}

export interface ChatParticipant {
  id: string;
  displayName: string;
  avatarUrl?: string;
  online: boolean;
}

export interface UserResponse {
  id: string;
  displayName?: string;
  email?: string;
  avatarUrl?: string;
  statusMessage?: string;
  lastSeenAt?: string;
  online?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // --- Chat Room ---

  createPrivateChat(friendId: string): Observable<ChatRoomDto> {
    return this.http.post<ChatRoomDto>(
      `${this.baseUrl}/ChatRoom/create/privateChat?friendId=${friendId}`,
      null,
      { withCredentials: true }
    );
  }

  createGroupChat(name: string, memberIds: string[]): Observable<ChatRoomDto> {
    return this.http.post<ChatRoomDto>(
      `${this.baseUrl}/ChatRoom/create/group`,
      { name, members: memberIds },
      { withCredentials: true }
    );
  }

  getUserChatRooms(currentUserId: string): Observable<ChatRoomDto[]> {
    return this.http.get<ChatRoomDto[]>(
      `${this.baseUrl}/ChatRoom/user/${currentUserId}`,
      { withCredentials: true }
    );
  }

  getChatRoomDetails(chatRoomId: string): Observable<ChatRoomDto> {
    return this.http.get<ChatRoomDto>(
      `${this.baseUrl}/ChatRoom/${chatRoomId}`,
      { withCredentials: true }
    );
  }

  // --- Messages ---

  getMessages(chatRoomId: string): Observable<ChatMessageResponse[]> {
    return this.http.get<ChatMessageResponse[]>(
      `${this.baseUrl}/ChatRoom/${chatRoomId}/messages`,
      { withCredentials: true }
    );
  }

  getMessagesPaged(chatRoomId: string, page: number, size: number = 50): Observable<ChatMessageResponse[]> {
    return this.http.get<ChatMessageResponse[]>(
      `${this.baseUrl}/ChatRoom/${chatRoomId}/messages?page=${page}&size=${size}`,
      { withCredentials: true }
    );
  }

  getMessagesAfter(chatRoomId: string, afterSeq: number, limit: number = 50): Observable<ChatMessageResponse[]> {
    return this.http.get<ChatMessageResponse[]>(
      `${this.baseUrl}/ChatRoom/${chatRoomId}/messages?afterSeq=${afterSeq}&size=${limit}`,
      { withCredentials: true }
    );
  }

  sendMessage(chatRoomId: string, content: string): Observable<ChatMessageResponse> {
    return this.http.post<ChatMessageResponse>(
      `${this.baseUrl}/ChatRoom/${chatRoomId}/messages`,
      { content },
      { withCredentials: true }
    );
  }

  // --- Users / Friends ---

  getAllUsers(): Observable<UserResponse[]> {
    return this.http.get<UserResponse[]>(
      `${this.baseUrl}/users`,
      { withCredentials: true }
    );
  }

  getFriends(currentUserId: string): Observable<UserResponse[]> {
    return this.http.get<UserResponse[]>(
      `${this.baseUrl}/users/${currentUserId}/friends`,
      { withCredentials: true }
    );
  }

  addFriend(currentUserId: string, phoneNumber: string): Observable<UserResponse> {
    return this.http.post<UserResponse>(
      `${this.baseUrl}/users/${currentUserId}/friends`,
      { phoneNumber },
      { withCredentials: true }
    );
  }

  getFriend(viewerId: string, targetId: string): Observable<UserResponse> {
    return this.http.get<UserResponse>(
      `${this.baseUrl}/users/${viewerId}/friend/${targetId}`,
      { withCredentials: true }
    );
  }

  // --- Presence ---

  setPresence(online: boolean): Observable<void> {
    return this.http.post<void>(
      `${this.baseUrl}/users/presence`,
      { online },
      { withCredentials: true }
    );
  }

  // --- Auth ---

  login(payload: {
    email: string;
    password: string;
  }): Observable<any> {
    return this.http.post(
      `${this.baseUrl}/auth/login`,
      payload,
      { withCredentials: true }
    );
  }

  register(payload: {
    phoneNumber: string;
    username: string;
    displayName: string;
    email: string;
    password: string;
  }): Observable<any> {
    return this.http.post(
      `${this.baseUrl}/auth/register`,
      payload,
      { withCredentials: true }
    );
  }
}
