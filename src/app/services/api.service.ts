import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {environment} from "../environments/environment";

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // 1. Create group chat
  createGroupChat(payload: {
    creatorId: string;
    name: string;
    members: string[];
  }): Observable<any> {
    return this.http.post(
      `${this.baseUrl}/ChatRoom/create/group`,
      payload,
      { withCredentials: true }
    );
  }

  // 2. Create private chat
  createPrivateChat(currentUserId: string, friendId: string): Observable<any> {
    const params = new HttpParams()
      .set('currentUserId', currentUserId)
      .set('friendId', friendId);

    return this.http.post(
      `${this.baseUrl}/ChatRoom/create/privateChat`,
      null,
      { params, withCredentials: true }
    );
  }

  // 3. Get chat rooms for user
  getUserChatRooms(currentUserId: string): Observable<any> {
    return this.http.get(
      `${this.baseUrl}/ChatRoom/user/${currentUserId}`,
      { withCredentials: true }
    );
  }

  // 4. Get chat room details
  getChatRoom(chatRoomId: string, currentUserId: string): Observable<any> {
    const params = new HttpParams().set('currentUserId', currentUserId);

    return this.http.get(
      `${this.baseUrl}/ChatRoom/${chatRoomId}`,
      { params, withCredentials: true }
    );
  }

  // 5. Get friends
  getFriends(currentUserId: string): Observable<any> {
    return this.http.get(
      `${this.baseUrl}/users/${currentUserId}/friends`,
      { withCredentials: true }
    );
  }

  // 6. Add friend
  addFriend(currentUserId: string, phoneNumber: string): Observable<any> {
    return this.http.post(
      `${this.baseUrl}/users/${currentUserId}/friends`,
      { phoneNumber },
      { withCredentials: true }
    );
  }

  // 7. Check friendship
  checkFriendship(viewerId: string, targetId: string): Observable<any> {
    return this.http.get(
      `${this.baseUrl}/users/${viewerId}/friend/${targetId}`,
      { withCredentials: true }
    );
  }

  // 8. Login
  login(payload: {
    username: string;
    password: string;
  }): Observable<any> {
    return this.http.post(
      `${this.baseUrl}/auth/login`,
      payload,
      { withCredentials: true }
    );
  }

  // 9. Register
  register(payload: {
    phoneNumber: string;
    username: string;
    displayName: string;
    password: string;
  }): Observable<any> {
    return this.http.post(
      `${this.baseUrl}/auth/register`,
      payload,
      { withCredentials: true }
    );
  }
}
