import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {Router, RouterModule} from '@angular/router';

@Component({
  selector: 'app-register-user',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './register-user.component.html',
  styleUrls: ['./register-user.component.less']
})
export class RegisterUserComponent {

  name = '';
  mobile = '';
  email = '';
  previewImage: string | null = null;
  errorMessage = '';

  constructor(private router: Router) {}

  register(): void {
    console.log('[REGISTER] submit triggered');

    if (!this.name || !this.mobile) {
      this.errorMessage = 'Name and Mobile Number are required.';
      return;
    }

    this.errorMessage = '';

    // TODO: Call register API
    console.log('Registering user:', {
      name: this.name,
      mobile: this.mobile,
      email: this.email
    });

    // Optional: redirect to login after success
    this.router.navigate(['/login']);
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }

  onImageChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];
    const reader = new FileReader();

    reader.onload = () => {
      this.previewImage = reader.result as string;
    };

    reader.readAsDataURL(file);
  }
}
