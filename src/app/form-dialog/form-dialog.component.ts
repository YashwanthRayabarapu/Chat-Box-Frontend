import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { ApiService } from '../services/api.service';
import { AuthService } from '../configs/services/AuthService';

@Component({
    selector: 'app-form-dialog',
    standalone: true,
    imports: [
        ReactiveFormsModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule
    ],
    templateUrl: './form-dialog.component.html'
})
export class FormDialogComponent implements OnInit {

    errorMessage: string | null = null;
    successMessage: string | null = null;

    constructor(
        private fb: FormBuilder,
        private apiService: ApiService,
        private auth: AuthService,
        private dialogRef: MatDialogRef<FormDialogComponent>
    ) { }

    form = this.fb.group({
        phoneNumber: ['', [Validators.required, Validators.pattern(/^[0-9]{8,15}$/)]]
    });

    ngOnInit() {
    }

    submit() {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        // Get current user from auth service
        this.auth.user$.subscribe(user => {
            if (!user) return;

            this.apiService.addFriend(user.id, this.form.value.phoneNumber as string).subscribe({
                next: (res: any) => {
                    this.successMessage = 'Friend added successfully!';
                    setTimeout(() => this.dialogRef.close(true), 1000);
                },
                error: (err: any) => {
                    this.errorMessage = err.error?.message || 'Failed to add friend. Check phone number.';
                }
            });
        });
    }

    close() {
        this.dialogRef.close();
    }
}