import { Component } from '@angular/core';
import { AuthService } from './Bindass/services/AuthService';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.less'],
})
export class AppComponent {
  title = 'Chat-Box-UI';

  constructor(private auth: AuthService) {
  }
}
