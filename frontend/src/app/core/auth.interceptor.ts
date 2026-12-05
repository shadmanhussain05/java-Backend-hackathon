import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api/admin')) return next(req);   // token is sent to admin endpoints only
  const auth = inject(AuthService);
  const router = inject(Router);
  const t = auth.token();
  const authed = t ? req.clone({ setHeaders: { Authorization: `Bearer ${t}` } }) : req;
  return next(authed).pipe(catchError(err => {
    if (err.status === 401 || err.status === 403) { auth.logout(); router.navigate(['/admin/login']); }
    return throwError(() => err);
  }));
};
