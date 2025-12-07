import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { HttpClient } from '@angular/common/http';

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

    constructor(private fb: FormBuilder,
        private http: HttpClient
    ) { }

    form = this.fb.group({
        UserName: [''],
        DisplayName: [''],
        phoneNumber: ['']
    })

    ngOnInit() {
        this.loadDraft();
    }

    saveDraft() {
        localStorage.setItem('draftForm', JSON.stringify(this.form.value));
    }

    loadDraft() {
        const localDraft = localStorage.getItem('draftForm');
        if (localDraft) {
            this.form.patchValue(JSON.parse(localDraft))
        }
    }

    submit() {
        this.http.post('', this.form.value)
            .subscribe({
                next: res => console.log('ok', res),
                error: err => console.error(err)
            })
    }
}