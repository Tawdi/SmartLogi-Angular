import { HttpEvent, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, Observable, throwError } from "rxjs";
import { Auth } from '../auth/auth';
import { Router } from '@angular/router';

export const jwtInterceptor: HttpInterceptorFn = (req, next): Observable<HttpEvent<unknown>> => {
    const authService = inject(Auth);
    const router = inject(Router);

    const token = authService.getToken();

    if (token) {
        req = req.clone({
            setHeaders: { Authorization: `Bearer ${token}` }
        });
    }

    // Gestion globale des erreurs (401/403 → déconnexion auto)
    return next(req).pipe(
        catchError((error) => {
            if (error.status === 401) {
                authService.logout();
                router.navigate(['/login'], { queryParams: { error: 'session_expired' } });
            }

            else if (error.status === 403) {
                router.navigate(['/unauthorized']);
                return throwError(() => new Error('Access denied'));
            }

            return throwError(() => error);
        })
    );
}
