import { HttpErrorResponse, HttpEvent, HttpHandler, HttpHandlerFn, HttpRequest } from "@angular/common/http";
import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { catchError, throwError } from "rxjs";

export function authInterceptor(req: HttpRequest<any>, next: HttpHandlerFn): import("rxjs").Observable<HttpEvent<any>> {
  const router = inject(Router);

  // Ensure withCredentials is set for all requests to send httpOnly cookies
  const authReq = req.clone({
    withCredentials: true
  });

  return next(authReq).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && !req.url.includes('/auth/me')) {
        // Clear local auth state and redirect to login
        try {
          localStorage.removeItem('authUser');
        } catch (e) {
          // localStorage may not be available
        }
        router.navigate(['/login']);
      }
      return throwError(() => err);
    })
  );
}
