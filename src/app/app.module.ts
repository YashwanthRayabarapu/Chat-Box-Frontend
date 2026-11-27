import { NgModule } from '@angular/core';
import {HttpClientModule} from "@angular/common/http";

/**
 * Legacy AppModule kept only for compatibility with older tooling.
 * The app is now fully standalone and bootstrapped via `main.ts` + `app.config.ts`.
 * All global providers (router, HTTP client, interceptors, initializers)
 * are configured in `app.config.ts`, not here.
 */
@NgModule({
  imports: [HttpClientModule]
})
export class AppModule { }

