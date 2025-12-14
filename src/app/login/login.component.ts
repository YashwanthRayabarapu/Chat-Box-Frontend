import { Component } from '@angular/core';
import {Router, RouterModule} from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../Bindass/services/AuthService';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.less']
})
export class LoginComponent {
  username = '';
  password = '';
  errorMessage = '';

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  login(form: NgForm): void {
    console.log('[LOGIN] ngSubmit triggered');

    if (form.invalid) {
      this.errorMessage = 'Please fill out the form correctly.';
      return;
    }

    this.errorMessage = '';

    this.auth.login(this.username, this.password).subscribe({
      next: (res: { user: any; token: string }) => {
        this.auth.setAuthData(res.user, res.token);

        this.username = '';
        this.password = '';
        form.resetForm();
        this.router.navigate(['/chat']);
      },
      error: () => {
        this.errorMessage = 'Invalid username or password.';
      }
    });
  }

  goToRegister(): void {
    this.router.navigate(['/register']);
  }

  testSubmit() {
    console.log("test")
  }
}
