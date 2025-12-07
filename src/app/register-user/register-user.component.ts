import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register-user',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register-user.component.html',
  styleUrl: './register-user.component.less'
})
export class RegisterUserComponent {

  name: string = '';
  mobile: string = '';
  email: string = '';
  previewImage: string | ArrayBuffer | null = null;
  errorMessage: string = '';

  constructor(private router: Router) {

  }

  register() {
    if (!this.name || !this.mobile) {
      this.errorMessage = "Name and Mobile Number are required.";
      return;
    }

    // TODO: Add API request
    console.log("Registering user...");
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }

  onImageChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => this.previewImage = reader.result;
      reader.readAsDataURL(file);
    }
  }

}
