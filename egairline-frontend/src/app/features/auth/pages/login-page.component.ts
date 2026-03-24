import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { AuthStateService } from '../../../core/auth/auth-state.service';
import { AuthFooterLinksComponent } from '../components/auth-footer-links.component';
import { EnterpriseLoginCardComponent } from '../components/enterprise-login-card.component';
import { AuthApiService } from '../data-access/auth-api.service';
import { AuthError } from '../models/auth-error.model';
import { createLoginForm } from '../models/login-form.utils';
import { LoginRequest } from '../models/login-request.model';

@Component({
  selector: 'app-login-page',
  imports: [CommonModule, EnterpriseLoginCardComponent, AuthFooterLinksComponent],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.css'
})
export class LoginPageComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authApi = inject(AuthApiService);
  private readonly authState = inject(AuthStateService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly isSubmitting = signal(false);
  readonly submitError = signal<string | null>(null);

  readonly loginForm = createLoginForm(this.formBuilder.nonNullable);

  constructor() {
    void this.redirectAuthenticatedUser();
  }

  submit(): void {
    if (this.loginForm.invalid || this.isSubmitting()) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.submitError.set(null);

    const { email, password } = this.loginForm.getRawValue();
    const payload: LoginRequest = { email, password };
    this.authApi
      .login(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.authState.loginSuccess(response);
          void this.router.navigateByUrl(this.getReturnUrl());
        },
        error: (error: HttpErrorResponse) => {
          this.submitError.set(this.mapErrorMessage(error));
          this.isSubmitting.set(false);
        },
        complete: () => {
          this.isSubmitting.set(false);
        }
      });
  }

  private async redirectAuthenticatedUser(): Promise<void> {
    await this.authState.initialize();

    if (this.authState.isAuthenticated()) {
      await this.router.navigateByUrl('/app');
    }
  }

  private getReturnUrl(): string {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    return returnUrl?.startsWith('/') ? returnUrl : '/app';
  }

  private mapErrorMessage(error: HttpErrorResponse): string {
    const backendError = error.error as Partial<AuthError> | null;

    if (error.status === 400) {
      return backendError?.message ?? 'Please review the form and try again.';
    }

    if (error.status === 401) {
      return backendError?.message ?? 'Invalid credentials or expired session.';
    }

    if (error.status === 409) {
      return backendError?.message ?? 'This account cannot be processed right now.';
    }

    if (error.status >= 500) {
      return 'The service is temporarily unavailable. Please try again later.';
    }

    return backendError?.message ?? 'Unable to sign in right now.';
  }
}
