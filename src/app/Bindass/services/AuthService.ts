import {environment} from "../../environments/environment";
import {Inject, Injectable, PLATFORM_ID} from "@angular/core";
import {BehaviorSubject} from "rxjs";
import {HttpClient} from "@angular/common/http";
import {Router} from "@angular/router";
import {isPlatformBrowser} from "@angular/common";
import {AuthUser} from "../../models/AuthUser";

@Injectable({ providedIn: 'root' })
export class AuthService {
  private userSubject = new BehaviorSubject<AuthUser | null>(null);
  user$ = this.userSubject.asObservable();

  private token: string | null = null;

  constructor(
    private http: HttpClient,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.restoreSession();
  }

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  /* ---------------- AUTH ---------------- */

  login(username: string, password: string) {
    return this.http.post<{ user: AuthUser; token: string }>(
      `${environment.apiUrl}/auth/login`,
      { username, password }
    );
  }

  setAuthData(user: AuthUser, token: string) {
    this.userSubject.next(user);
    this.token = token;

    if (this.isBrowser()) {
      localStorage.setItem('USER', JSON.stringify(user));
      localStorage.setItem('TOKEN', token);
    }
  }

  logout() {
    this.userSubject.next(null);
    this.token = null;

    if (this.isBrowser()) {
      localStorage.clear();
    }

    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return !!this.token;
  }

  getToken(): string | null {
    return this.token;
  }

  /* ---------------- SESSION ---------------- */

  private restoreSession() {
    if (!this.isBrowser()) return;

    const user = localStorage.getItem('USER');
    const token = localStorage.getItem('TOKEN');

    if (user && token) {
      this.userSubject.next(JSON.parse(user));
      this.token = token;
    }
  }

  /* ---------------- DEV AUTO LOGIN ---------------- */

  devAutoLogin() {
    if (
      environment.production ||
      !environment.devAutoLogin ||
      this.isLoggedIn()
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
