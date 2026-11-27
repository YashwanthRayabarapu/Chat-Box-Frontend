import { Injectable, OnDestroy, NgZone } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from '../environments/environment';

export interface NotificationEvent {
  type: string;
  data: any;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService implements OnDestroy {

  private emitter: EventSource | null = null;
  private notifications$ = new BehaviorSubject<NotificationEvent | null>(null);
  public notifications = this.notifications$.asObservable();

  constructor(
    private ngZone: NgZone
  ) {}

  /**
   * Connect to the SSE notification stream.
   * The backend expects the httpOnly auth cookie sent automatically.
   */
  connect(): void {
    this.disconnect();

    const url = `${environment.apiUrl}/notifications/subscribe`;
    this.emitter = new EventSource(url);

    this.emitter.onopen = () => {
      console.log('[SSE] Notification stream connected');
    };

    // Handle named "notification" events
    this.emitter.addEventListener('notification', (event: MessageEvent) => {
      this.ngZone.run(() => {
        try {
          const data = JSON.parse(event.data);
          this.notifications$.next({ type: 'notification', data });
        } catch {
          this.notifications$.next({ type: 'notification', data: event.data });
        }
      });
    });

    // Handle generic messages
    this.emitter.onmessage = (event: MessageEvent) => {
      this.ngZone.run(() => {
        try {
          const data = JSON.parse(event.data);
          this.notifications$.next({ type: 'message', data });
        } catch {
          this.notifications$.next({ type: 'message', data: event.data });
        }
      });
    };

    this.emitter.onerror = () => {
      console.warn('[SSE] Notification stream error – reconnecting...');
      this.disconnect();
      // Reconnect after a short delay
      setTimeout(() => this.connect(), 3000);
    };
  }

  /**
   * Close the SSE connection.
   */
  disconnect(): void {
    if (this.emitter) {
      this.emitter.close();
      this.emitter = null;
    }
  }

  ngOnDestroy(): void {
    this.disconnect();
  }
}
