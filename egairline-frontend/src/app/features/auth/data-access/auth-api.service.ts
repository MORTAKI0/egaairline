import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { AUTH_REDIRECT_ON_401 } from '../../../core/interceptors/auth-context.tokens';
import { LoginRequest } from '../models/login-request.model';
import { LoginResponse } from '../models/login-response.model';
import { RegisterRequest } from '../models/register-request.model';
import { RegisterResponse } from '../models/register-response.model';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthApiService {
  private readonly http = inject(HttpClient);
  private readonly authBaseUrl = `${environment.apiBaseUrl}/auth`;

  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.authBaseUrl}/login`, payload, {
      context: new HttpContext().set(AUTH_REDIRECT_ON_401, false)
    });
  }

  register(payload: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.authBaseUrl}/register`, payload, {
      context: new HttpContext().set(AUTH_REDIRECT_ON_401, false)
    });
  }

  getMe(): Observable<User> {
    return this.http.get<User>(`${this.authBaseUrl}/me`, {
      context: new HttpContext().set(AUTH_REDIRECT_ON_401, false)
    });
  }
}
