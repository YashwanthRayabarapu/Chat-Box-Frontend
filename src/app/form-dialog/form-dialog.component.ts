import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ApiService, UserResponse } from '../services/api.service';
import { AuthService } from '../configs/services/AuthService';
import { take } from 'rxjs';

@Component({
    selector: 'app-form-dialog',
    standalone: true,
    imports: [
        ReactiveFormsModule,
        CommonModule
    ],
    templateUrl: './form-dialog.component.html',
    styleUrl: './form-dialog.component.less'
})
export class FormDialogComponent implements OnInit {
    @Input() mode: 'friend' | 'group' = 'friend';
    @Output() closed = new EventEmitter<boolean>();

    errorMessage: string | null = null;
    successMessage: string | null = null;
    friends: UserResponse[] = [];
    selectedUsers: string[] = [];

    friendForm = this.fb.group({
        phoneNumber: ['', [Validators.required, Validators.pattern(/^[0-9]{8,15}$/)]]
    });

    groupForm = this.fb.group({
        name: ['', [Validators.required, Validators.minLength(2)]]
    });

    constructor(
        private fb: FormBuilder,
        private apiService: ApiService,
        private auth: AuthService
    ) { }

    ngOnInit() {
        if (this.mode === 'group') {
            this.auth.user$.pipe(take(1)).subscribe(user => {
                if (!user) return;
                this.apiService.getFriends(user.id).subscribe({
                    next: friends => this.friends = friends || [],
                    error: () => this.friends = []
                });
            });
        }
    }

    submitFriend() {
        if (this.friendForm.invalid) {
            this.friendForm.markAllAsTouched();
            return;
        }

        this.auth.user$.pipe(take(1)).subscribe(user => {
            if (!user) return;

            this.apiService.addFriend(user.id, this.friendForm.value.phoneNumber as string).subscribe({
                next: () => {
                    this.successMessage = 'Friend added successfully!';
                    setTimeout(() => this.closed.emit(true), 800);
                },
                error: (err: any) => {
                    this.errorMessage = this.errorMessageFor(err, 'Could not add this friend. Check the phone number and try again.');
                }
            });
        });
    }

    submitGroup() {
        if (this.groupForm.invalid) {
            this.groupForm.markAllAsTouched();
            return;
        }

        if (this.selectedUsers.length === 0) {
            this.errorMessage = 'Select at least one member for the group.';
            return;
        }

        const name = this.groupForm.value.name as string;
        this.apiService.createGroupChat(name, this.selectedUsers).subscribe({
            next: () => {
                this.successMessage = 'Group created successfully!';
                setTimeout(() => this.closed.emit(true), 800);
            },
            error: (err: any) => {
                this.errorMessage = this.errorMessageFor(err, 'Could not create this group. Please try again.');
            }
        });
    }

    toggleUser(userId: string) {
        const index = this.selectedUsers.indexOf(userId);
        if (index > -1) {
            this.selectedUsers.splice(index, 1);
        } else {
            this.selectedUsers.push(userId);
        }
    }

    close() {
        this.closed.emit(false);
    }

    private errorMessageFor(error: any, fallback: string): string {
        const message = error?.error?.message || error?.error?.detail;
        if (typeof message === 'string' && message.trim()) {
            return message;
        }
        if (error?.status === 400) {
            return 'You cannot add yourself as a friend.';
        }
        if (error?.status === 404) {
            return 'No user found with that phone number.';
        }
        if (error?.status === 409) {
            return 'This user is already your friend.';
        }
        if (error?.status === 0) {
            return 'Cannot reach the chat service. Check that it is running and try again.';
        }
        return fallback;
    }
}
