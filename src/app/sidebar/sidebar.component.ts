import { Component } from '@angular/core';

import { MatDialog } from '@angular/material/dialog';
import { FormDialogComponent } from '../form-dialog/form-dialog.component';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.less'
})

export class SidebarComponent {

  constructor(private dialog: MatDialog) { }
  openForm() {
    this.dialog.open(FormDialogComponent, {
      width: '400px',
      data: {} // optional data passing
    });
  }
}
