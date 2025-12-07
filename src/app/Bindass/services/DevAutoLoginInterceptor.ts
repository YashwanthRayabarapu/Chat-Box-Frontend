import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './AuthService';
import { environment } from '../../environments/environment';

@Injectable()
export class DevAutoLoginInterceptor implements HttpInterceptor {

    constructor(private auth: AuthService) { }

    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

        if (!environment.production && !this.auth.getToken()) {
            this.auth.setAuthData(
                { id: 'dev-user', roles: ['ADMIN'] },
                'dev-token'
            );
        }

        return next.handle(req);
    }
}
