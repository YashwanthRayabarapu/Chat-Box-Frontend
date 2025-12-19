import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { RegisterUserComponent } from './register-user/register-user.component';
import { AppComponent } from './app.component';
import { ChatComponent } from './chat/chat.component';
import { AuthGuard } from './Bindass/services/AuthGuard';

export const routes: Routes = [

  /* ---------- Public Routes ---------- */
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterUserComponent },

  /* ---------- Protected Routes ---------- */
  {
    path: 'chat',
    component: ChatComponent,
    canActivate: [AuthGuard]
  },

  /* ---------- Fallback ---------- */
  { path: '**', redirectTo: 'login' }
];
