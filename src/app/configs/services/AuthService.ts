import { environment } from "../../environments/environment";
import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";
import { HttpClient } from "@angular/common/http";
import { Router } from "@angular/router";
import { AuthUser } from "../../models/AuthUser";

@Injectable({ providedIn: 'root' })
export class AuthService {
  private userSubject = new BehaviorSubject<AuthUser | null>(null);
  user$ = this.userSubject.asObservable();

  private token: string | null = null;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  /* ---------------- AUTH ---------------- */

  login(username: string, password: string) {
    return this.http.post<{ user: AuthUser; token: string }>(
      `${environment.apiUrl}/auth/login`,
      { username, password }
    );
  }

  register(phoneNumber: string, username: string, displayName: string, password: string) {
    return this.http.post<{ user: AuthUser; token: string }>(
      `${environment.apiUrl}/auth/register`,
      { phoneNumber, username, displayName, password }
    );
  }

  setAuthData(user: AuthUser, token: string) {
    this.userSubject.next(user);
    this.token = token;
  }

  logout() {
    this.userSubject.next(null);
    this.token = null;
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return !!this.token;
  }

  getToken(): string | null {
    return this.token;
  }

  /* ---------------- DEV AUTO LOGIN ---------------- */

  devAutoLogin() {
    if (
      environment.production ||
      !environment.devAutoLogin ||
      this.isLoggedIn() ||
      typeof window === 'undefined' ||
      window.location.hostname !== 'localhost'
    ) return;

    console.warn('[DEV] Auto-login enabled');

    this.login(
      environment.devUser.username,
      environment.devUser.password
    ).subscribe({
      next: res => this.setAuthData(res.user, res.token),
      error: err => console.error('[DEV LOGIN FAILED]', err)
    });
  }
}
