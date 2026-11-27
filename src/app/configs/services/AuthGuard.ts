import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { filter, map, Observable, take } from 'rxjs';
import { AuthService } from './AuthService';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
    constructor(private auth: AuthService, private router: Router) { }

    canActivate(): Observable<boolean | ReturnType<Router['createUrlTree']>> {
        return this.auth.authReady$.pipe(
            filter((ready) => ready),
            take(1),
            map(() => this.auth.isLoggedIn()
                ? true
                : this.router.createUrlTree(['/login']))
        );
    }
}
