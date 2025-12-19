import '@angular/localize/init';

// Fix for global object (needed by some libraries like SockJS)
(window as any).global = window;
