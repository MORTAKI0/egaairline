import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { AuthStateService } from '../../../core/auth/auth-state.service';
import { AuthFooterLinksComponent } from '../components/auth-footer-links.component';
import { EnterpriseRegisterCardComponent } from '../components/enterprise-register-card.component';
import { AuthApiService } from '../data-access/auth-api.service';
import { RegisterRequest } from '../models/register-request.model';
import { createRegisterForm } from '../models/register-form.utils';

@Component({
  selector: 'app-register-page',
  imports: [CommonModule, EnterpriseRegisterCardComponent, AuthFooterLinksComponent],
  templateUrl: './register-page.component.html',
  styleUrl: './login-page.component.css'
})
export class RegisterPageComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authApi = inject(AuthApiService);
  private readonly authState = inject(AuthStateService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly isSubmitting = signal(false);
  readonly submitError = signal<string | null>(null);

  readonly registerForm = createRegisterForm(this.formBuilder.nonNullable);

  constructor() {
    void this.redirectAuthenticatedUser();
  }

  submit(): void {
    if (this.registerForm.invalid || this.isSubmitting()) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.submitError.set(null);

    const { email, password } = this.registerForm.getRawValue();
    const payload: RegisterRequest = { email, password };

    this.authApi
      .register(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          void this.router.navigate(['/login'], {
            queryParams: { registered: 1 }
          });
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
      await this.router.navigateByUrl(
        this.authState.resolvePostLoginUrl(this.route.snapshot.queryParamMap.get('returnUrl'))
      );
    }
  }

  private mapErrorMessage(error: HttpErrorResponse): string {
    const backendMessage = this.extractBackendMessage(error);

    if (error.status === 400) {
      return backendMessage ?? 'Please review the form and try again.';
    }

    if (error.status === 409) {
      return backendMessage ?? 'That email address is already in use.';
    }

    if (error.status >= 500) {
      return 'The service is temporarily unavailable. Please try again later.';
    }

    return backendMessage ?? 'Unable to create your account right now.';
  }

  private extractBackendMessage(error: HttpErrorResponse): string | null {
    if (error.error && typeof error.error === 'object' && 'message' in error.error) {
      const message = error.error.message;
      return typeof message === 'string' ? message : null;
    }

    return null;
  }
}
