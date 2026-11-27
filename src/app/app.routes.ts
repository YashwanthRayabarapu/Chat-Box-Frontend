import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { RegisterUserComponent } from './register-user/register-user.component';
import { MainAppComponent } from './main-app/main-app.component';
import { AuthGuard } from './configs/services/AuthGuard';

export const routes: Routes = [

  /* ---------- Public Routes ---------- */
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterUserComponent },

  /* ---------- Protected Routes ---------- */
  {
    path: 'chat-box-app',
    component: MainAppComponent,
    canActivate: [AuthGuard]
  },

  /* ---------- Fallback ---------- */
  { path: '**', redirectTo: 'login' }
];
