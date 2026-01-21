import {HttpEvent, HttpInterceptorFn} from '@angular/common/http';
import {catchError, Observable, throwError} from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next): Observable<HttpEvent<unknown>> => {
  return next(req).pipe(
    catchError((err) => {
      if (err.status === 401 || err.status === 403) {
        return throwError(() => err);
      }

      const error = err.error?.message ||
                   err.statusText ||
                   'An unexpected error occurred';

      return throwError(() => new Error(error));
    })
  );
};
