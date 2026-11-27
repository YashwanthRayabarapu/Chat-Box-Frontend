import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-jarvis-right-panel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './jarvis-right-panel.component.html',
  styleUrl: './jarvis-right-panel.component.less'
})
export class JarvisRightPanelComponent {
  @Input() participantName: string = '';
  @Input() participantAvatar: string | null = null;
  @Input() currentUser: any = null;

  getInitials(name: string): string {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  getCurrentTime(): string {
    return new Date().toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  }

  getCurrentDate(): string {
    return new Date().toLocaleDateString('en-US', { 
      weekday: 'short',
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  }
}
