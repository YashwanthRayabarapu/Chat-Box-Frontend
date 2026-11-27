import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../configs/services/AuthService';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.less']
})
export class LoginComponent {
  loginForm: FormGroup;
  errorMessage = '';

  constructor(
    private auth: AuthService,
    private router: Router,
    private fb: FormBuilder
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  login(): void {
    console.log('[LOGIN] submit triggered');

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.errorMessage = 'Please fill out the form correctly.';
      return;
    }

    this.errorMessage = '';
    const { email, password } = this.loginForm.value;

    this.auth.login(email, password).subscribe({
      next: (res: { user: any; token: string | null }) => {
        // Token is stored in httpOnly cookie automatically
        this.auth.setAuthData(res.user);

        this.loginForm.reset();
        this.router.navigate(['/chat-box-app']);
      },
      error: () => {
        this.errorMessage = 'Invalid username or password.';
      }
    });
  }

  goToRegister(): void {
    this.router.navigate(['/register']);
  }

  isInvalid(controlName: string): boolean {
    const control = this.loginForm.get(controlName);
    return !!control && control.invalid && (control.touched || control.dirty);
  }

  get isEmailInvalid() {
    return this.isInvalid('email');
  }

  get isPasswordInvalid() {
    return this.isInvalid('password');
  }
}
