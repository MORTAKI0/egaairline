import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthStateService } from '../auth/auth-state.service';
import { AUTH_REDIRECT_ON_401 } from './auth-context.tokens';

const isApiRequest = (url: string): boolean => url.startsWith(environment.apiBaseUrl);
const isLoginRequest = (url: string): boolean => url === `${environment.apiBaseUrl}/auth/login`;

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const authState = inject(AuthStateService);
  const token = authState.token();
  const shouldAttachToken = token !== null && isApiRequest(request.url);

  const authorizedRequest = shouldAttachToken
    ? request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      })
    : request;

  return next(authorizedRequest).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        token !== null &&
        isApiRequest(request.url)
      ) {
        authState.clearSessionState();

        if (request.context.get(AUTH_REDIRECT_ON_401) && !isLoginRequest(request.url)) {
          authState.handleUnauthorizedRedirect();
        }
      }

      return throwError(() => error);
    })
  );
};
