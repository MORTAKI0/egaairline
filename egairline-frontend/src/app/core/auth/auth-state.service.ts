import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthApiService } from '../../features/auth/data-access/auth-api.service';
import { LoginRequest } from '../../features/auth/models/login-request.model';
import { LoginResponse } from '../../features/auth/models/login-response.model';
import { User } from '../../features/auth/models/user.model';
import { TokenStorageService } from './token-storage.service';

@Injectable({
  providedIn: 'root'
})
export class AuthStateService {
  private readonly authApi = inject(AuthApiService);
  private readonly tokenStorage = inject(TokenStorageService);
  private readonly router = inject(Router);
  private readonly adminLandingUrl = '/app/admin/flights';
  private readonly clientLandingUrl = '/app/bookings';

  readonly token = signal<string | null>(null);
  readonly currentUser = signal<User | null>(null);
  readonly authReady = signal(false);
  readonly isAuthenticated = computed(
    () => this.token() !== null && this.currentUser() !== null
  );
  readonly isAdmin = computed(() => this.currentUser()?.role === 'ADMIN');

  private initializationPromise: Promise<void> | null = null;

  initialize(): Promise<void> {
    if (this.authReady()) {
      return Promise.resolve();
    }

    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    const storedToken = this.tokenStorage.getToken();
    if (!storedToken) {
      this.clearSessionState();
      this.authReady.set(true);
      return Promise.resolve();
    }

    this.token.set(storedToken);
    this.authReady.set(false);

    this.initializationPromise = firstValueFrom(this.authApi.getMe())
      .then((user) => {
        this.currentUser.set(user);
      })
      .catch(() => {
        this.clearSessionState();
      })
      .finally(() => {
        this.authReady.set(true);
        this.initializationPromise = null;
      });

    return this.initializationPromise;
  }

  async createAuthenticatedSession(payload: LoginRequest): Promise<void> {
    this.authReady.set(false);

    try {
      const response = await firstValueFrom(this.authApi.login(payload));
      this.applyToken(response);
      await this.loadCurrentUser();
    } catch (error) {
      this.clearSessionState();
      throw error;
    } finally {
      this.authReady.set(true);
    }
  }

  logout(): Promise<boolean> {
    this.clearSessionState();
    return this.router.navigateByUrl('/');
  }

  handleUnauthorizedRedirect(): void {
    const currentUrl = this.router.url;
    this.clearSessionState();

    if (currentUrl.startsWith('/login')) {
      return;
    }

    void this.router.navigate(['/login'], {
      queryParams: currentUrl.startsWith('/app') ? { returnUrl: currentUrl } : undefined
    });
  }

  resolvePostLoginUrl(returnUrl: string | null | undefined): string {
    if (this.isSafeReturnUrl(returnUrl)) {
      return returnUrl;
    }

    return this.isAdmin() ? this.adminLandingUrl : this.clientLandingUrl;
  }

  clearSessionState(): void {
    this.tokenStorage.clearToken();
    this.token.set(null);
    this.currentUser.set(null);
  }

  private applyToken(response: LoginResponse): void {
    this.tokenStorage.setToken(response.token);
    this.token.set(response.token);
  }

  private async loadCurrentUser(): Promise<void> {
    const user = await firstValueFrom(this.authApi.getMe());
    this.currentUser.set(user);
  }

  private isSafeReturnUrl(returnUrl: string | null | undefined): returnUrl is string {
    return Boolean(returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('//'));
  }
}
