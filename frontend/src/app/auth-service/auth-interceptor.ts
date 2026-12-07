import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth-service';
import { Router } from '@angular/router';


export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);
    const token = authService.getToken();
    const router = inject(Router);

    // N'attache pas le token à l'authentification endpoints 
    if (req.url.startsWith('/api/auth/')) {
        return next(req);
    }

    const authorizedReq = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

    return next(authorizedReq).pipe(
        catchError((error: HttpErrorResponse) => {
            if (error.status === 401) {
                // Token expiré ou non valide, redirection vers le login
                const retour = router.url;
                authService.logout();
                router.navigate(['/login'], { queryParams: { retour } });
            }
            return throwError(() => error);
        })
    );
};