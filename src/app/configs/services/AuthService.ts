import { environment } from "../../environments/environment";
import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";
import { HttpClient } from "@angular/common/http";
import { Router } from "@angular/router";
import { AuthUser } from "../../models/AuthUser";
import { WebSocketService } from "./WebSocketService";
import { NotificationService } from "../../services/notification.service";

@Injectable({ providedIn: 'root' })
export class AuthService {
  private userSubject = new BehaviorSubject<AuthUser | null>(null);
  user$ = this.userSubject.asObservable();
  private authReadySubject = new BehaviorSubject(false);
  authReady$ = this.authReadySubject.asObservable();
  private authStateVersion = 0;

  constructor(
    private http: HttpClient,
    private router: Router,
    private ws: WebSocketService,
    private notificationService: NotificationService
  ) {
    // Restore auth state from httpOnly cookie on service initialization
    this.restoreAuthState();
  }

  /* ---------------- AUTH ---------------- */

  login(email: string, password: string) {
    return this.http.post<{ user: AuthUser; token: string | null }>(
      `${environment.apiUrl}/auth/login`,
      { email, password },
      { withCredentials: true } // Required for cookies
    );
  }

  register(phoneNumber: string, username: string, displayName: string, email: string, password: string) {
    return this.http.post<{ user: AuthUser; token: string | null }>(
      `${environment.apiUrl}/auth/register`,
      { phoneNumber, username, displayName, email, password },
      { withCredentials: true } // Required for cookies
    );
  }

  /**
   * Get current authenticated user from backend
   * Uses httpOnly cookie automatically
   */
  getCurrentUser() {
    return this.http.get<AuthUser>(
      `${environment.apiUrl}/auth/me`,
      { withCredentials: true } // Required for cookies
    );
  }

  setAuthData(user: AuthUser) {
    this.authStateVersion++;
    this.userSubject.next(user);
    this.authReadySubject.next(true);
  }

  logout() {
    // Disconnect WebSocket and SSE before clearing auth
    this.ws.disconnect();
    this.notificationService.disconnect();

    // Call backend logout to clear httpOnly cookie
    this.http.post(
      `${environment.apiUrl}/auth/logout`,
      {},
      { withCredentials: true }
    ).subscribe({
      next: () => {
        this.userSubject.next(null);
        this.router.navigate(['/login']);
      },
      error: () => {
        // Even if logout fails, clear local state
        this.userSubject.next(null);
        this.router.navigate(['/login']);
      }
    });
  }

  isLoggedIn(): boolean {
    return this.userSubject.value !== null;
  }

  /**
   * Note: Token is stored in httpOnly cookie and cannot be accessed via JavaScript
   * This method is kept for backward compatibility but returns null
   * The cookie is automatically sent with requests via withCredentials: true
   */
  getToken(): string | null {
    // httpOnly cookies cannot be accessed from JavaScript
    // The token is automatically sent with requests via cookies
    return null;
  }

  /**
   * Restore authentication state by calling /auth/me endpoint
   * The httpOnly cookie is automatically sent with the request
   */
  private restoreAuthState(): void {
    if (typeof window === 'undefined') {
      this.authReadySubject.next(true);
      return;
    }

    const restoreVersion = this.authStateVersion;

    this.getCurrentUser().subscribe({
      next: (user) => {
        if (this.authStateVersion === restoreVersion) {
          this.userSubject.next(user);
          this.authStateVersion++;
        }
        this.authReadySubject.next(true);
      },
      error: () => {
        // Not authenticated or token expired - clear state
        if (this.authStateVersion === restoreVersion) {
          this.userSubject.next(null);
          this.authStateVersion++;
        }
        this.authReadySubject.next(true);
      }
    });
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
      environment.devUser.email,
      environment.devUser.password
    ).subscribe({
      next: res => this.setAuthData(res.user), // Token is in httpOnly cookie
      error: err => console.error('[DEV LOGIN FAILED]', err)
    });
  }
}
