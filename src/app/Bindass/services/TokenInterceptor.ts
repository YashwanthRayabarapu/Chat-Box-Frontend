import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';

import { throwError } from 'rxjs';
import { AuthService } from './AuthService';

@Injectable()
export class TokenInterceptor implements HttpInterceptor {

    constructor(private authService: AuthService) { }

    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        const token = this.authService.getToken();

        const authReq = token
            ? req.clone({ headers: req.headers.set('Authorization', `Bearer ${token}`) })
            : req;

        return next.handle(authReq).pipe(
            catchError(err => {
                if (err.status === 401) {
                    this.authService.logout();
                }
                return throwError(() => err);
            })
        );
    }
}
