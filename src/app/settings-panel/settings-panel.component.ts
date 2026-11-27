import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-settings-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings-panel.component.html',
  styleUrl: './settings-panel.component.less'
})
export class SettingsPanelComponent {
  settings = {
    notifications: true,
    soundEnabled: true,
    desktopNotifications: true,
    showTypingIndicator: true,
    showOnlineStatus: true,
    theme: 'dark',
    fontSize: 'medium',
    messageEffects: true
  };

  toggleSetting(key: string): void {
    const settings = this.settings as any;
    if (typeof settings[key] === 'boolean') {
      settings[key] = !settings[key];
    }
  }
}
