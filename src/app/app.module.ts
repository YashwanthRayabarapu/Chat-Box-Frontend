import { APP_INITIALIZER, NgModule } from '@angular/core';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthInterceptor } from './Bindass/services/AuthInterceptor';
import { AuthService } from './Bindass/services/AuthService';

export function initAuth(auth: AuthService) {
  return () => auth.devAutoLogin();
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

