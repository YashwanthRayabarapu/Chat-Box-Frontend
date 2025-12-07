import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';

export interface AuthUser {
    id: number;
    username: string;
    roles: string[];
}

@Injectable({ providedIn: 'root' })
export class AuthService {

    private userSubject = new BehaviorSubject<AuthUser | null>(null);
    public user$ = this.userSubject.asObservable();

    private token: string | null = null;

    constructor(private http: HttpClient, private router: Router) {
        this.restoreSession();
        this.autoLoginDevMode();
    }

    private isBrowser(): boolean {
        return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
    }

    login(username: string, password: string): Observable<{ user: AuthUser; token: string }> {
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

    getUser(): AuthUser | null {
        return this.userSubject.value;
    }

    getToken(): string | null {
        return this.token;
    }

    isLoggedIn(): boolean {
        return !!this.token || !!localStorage.getItem('TOKEN');
    }

    private restoreSession() {
        if (!this.isBrowser()) return;

        const storedUser = localStorage.getItem('USER');
        const storedToken = localStorage.getItem('TOKEN');

        if (storedUser && storedToken) {
            this.userSubject.next(JSON.parse(storedUser));
            this.token = storedToken;
        }
    }


    logout() {
        this.userSubject.next(null);
        this.token = null;

        if (this.isBrowser()) {
            localStorage.removeItem('USER');
            localStorage.removeItem('TOKEN');
        }

        this.router.navigate(['/login']);
    }

    private autoLoginDevMode() {
        if (!this.isBrowser() || environment.production || !environment.devAutoLogin) return;

        if (this.getUser()) return; // already logged in

        console.warn('%c[DEV MODE] Auto-login enabled', 'color: orange');

        this.login(environment.devUser.username, environment.devUser.password)
            .subscribe({
                next: (res) => this.setAuthData(res.user, res.token),
                error: (err) => console.error('[DEV AUTO-LOGIN] failed', err)
            });
    }
}
