import { AfterViewInit, Component, ViewChild, ViewContainerRef } from '@angular/core';
import { ChatComponent } from '../chat/chat.component';

@Component({
  selector: 'app-content-panel',
  standalone: true,
  imports: [ChatComponent],
  templateUrl: './content-panel.component.html',
  styleUrl: './content-panel.component.less',
})
export class ContentPanelComponent {

}
