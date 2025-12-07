import { APP_INITIALIZER, NgModule } from '@angular/core';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthInterceptor } from './Bindass/services/AuthInterceptor';
import { AuthService } from './Bindass/services/AuthService';

export function initAuth(authService: AuthService) {
    return () => authService.init();
}

@NgModule({
    providers: [
        {
            provide: APP_INITIALIZER,
            useFactory: initAuth,
            deps: [AuthService],
            multi: true
        },
        {
            provide: HTTP_INTERCEPTORS,
            useClass: AuthInterceptor,
            multi: true
        }
    ]
})
export class AppModule { }

