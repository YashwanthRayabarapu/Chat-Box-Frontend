import { Component, Input } from '@angular/core';
import { ChatComponent } from '../chat/chat.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-content-panel',
  standalone: true,
  imports: [ChatComponent, CommonModule],
  templateUrl: './content-panel.component.html',
  styleUrl: './content-panel.component.less',
})
export class ContentPanelComponent {
  @Input() roomId: string | null = null;
}
