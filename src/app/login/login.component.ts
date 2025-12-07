import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../Bindass/services/AuthService';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.less']
})
export class LoginComponent {
  username = '';
  password = '';
  errorMessage = '';

  constructor(private auth: AuthService, private router: Router) { }

  login(form: NgForm, event: Event) {
    event?.preventDefault();

    if (form.invalid) {
      this.errorMessage = 'Please fill out the form correctly.';
      return;
    }

    this.errorMessage = '';

    this.auth.login(this.username, this.password).subscribe({
      next: (res) => {
        this.auth.setAuthData(res.user, res.token);
        this.router.navigate(['/chat']);
        this.username = '';
        this.password = '';
      },
      error: () => {
        this.errorMessage = 'Invalid username or password.';
      }
    });
  }

  goToRegister() {
    console.log('Navigating to Register page');
    this.router.navigate(['/register']);
  }
}
