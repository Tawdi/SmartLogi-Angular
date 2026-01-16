import {HttpEvent, HttpInterceptorFn} from '@angular/common/http';
import {catchError, Observable, throwError} from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next): Observable<HttpEvent<unknown>> => {
  return next(req).pipe(
    catchError(err => {
      // Ajoutez ici une gestion plus avancée (toasts, logging)
      const error = err.error?.message || err.statusText;
      return throwError(() => new Error(error));
    })
  );
};
