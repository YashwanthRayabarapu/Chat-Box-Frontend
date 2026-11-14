import { Component } from '@angular/core';
import { HeaderComponent } from "../header/header.component";
import { SidebarComponent } from "../sidebar/sidebar.component";
import { ContentPanelComponent } from "../content-panel/content-panel.component";

@Component({
  selector: 'app-main-app',
  standalone: true,
  imports: [HeaderComponent, SidebarComponent, ContentPanelComponent],
  templateUrl: './main-app.component.html',
  styleUrl: './main-app.component.less'
})
export class MainAppComponent {
  selectedRoomId: string | null = null;

  onRoomSelected(roomId: string): void {
    this.selectedRoomId = roomId;
  }
}
