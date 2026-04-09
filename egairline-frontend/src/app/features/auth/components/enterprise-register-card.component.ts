import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { RegisterFormControls, RegisterFormGroup } from '../models/register-form.utils';

@Component({
  selector: 'app-enterprise-register-card',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="register-surface">
      <div class="card-header">
        <p class="eyebrow">Client registration</p>
        <h1>Create your account</h1>
        <p class="supporting-copy">
          Register with your email and password to start using the client booking workspace.
        </p>
      </div>

      <div class="status-slot loading-slot" [class.active]="submitting()">
        @if (submitting()) {
          <div class="loading-indicator" aria-hidden="true">
            <span></span>
          </div>
          <span>Creating your account now.</span>
        } @else {
          <span>Your registration status will appear here while the request is processing.</span>
        }
      </div>

      <div class="status-slot validation-slot" [class.active]="hasValidationFeedback()">
        <span>{{ validationMessage() }}</span>
      </div>

      <div class="status-slot error-slot" [class.active]="submitError() !== null" aria-live="polite">
        <span>{{ submitError() ?? 'Registration errors will appear here if account creation fails.' }}</span>
      </div>

      <form class="register-form" [formGroup]="form()" (ngSubmit)="submitForm.emit()">
        <label class="field">
          <span>Email</span>
          <input type="email" formControlName="email" placeholder="you@example.com" />
          @if (showControlError('email', 'required')) {
            <small>Email is required.</small>
          } @else if (showControlError('email', 'email')) {
            <small>Enter a valid email address.</small>
          }
        </label>

        <label class="field">
          <span>Password</span>
          <input type="password" formControlName="password" placeholder="Between 8 and 100 characters" />
          @if (showControlError('password', 'required')) {
            <small>Password is required.</small>
          } @else if (showControlError('password', 'minlength') || showControlError('password', 'maxlength')) {
            <small>Password must be between 8 and 100 characters.</small>
          }
        </label>

        <label class="field">
          <span>Confirm password</span>
          <input type="password" formControlName="confirmPassword" placeholder="Repeat your password" />
          @if (showControlError('confirmPassword', 'required')) {
            <small>Confirm your password.</small>
          } @else if (showPasswordMismatch()) {
            <small>Passwords must match.</small>
          }
        </label>

        <button type="submit" [disabled]="form().invalid || submitting()">
          {{ submitting() ? 'Creating account...' : 'Create account' }}
        </button>

        <p class="secondary-copy">
          Already registered?
          <a routerLink="/login">Sign in</a>
        </p>
      </form>
    </section>
  `,
  styles: [
    `
      .register-surface {
        display: grid;
        gap: 0.95rem;
        width: min(100%, 25.5rem);
      }

      .card-header {
        display: grid;
        gap: 0.55rem;
      }

      .eyebrow {
        margin: 0;
        color: #58657b;
        text-transform: uppercase;
        letter-spacing: 0.16em;
        font-size: 0.68rem;
        font-weight: 800;
      }

      h1 {
        margin: 0;
        color: #15203d;
        font-size: clamp(1.9rem, 2.5vw, 2.3rem);
        line-height: 1.04;
      }

      .supporting-copy {
        margin: 0;
        color: #576174;
        line-height: 1.65;
      }

      .status-slot {
        min-height: 2.85rem;
        display: grid;
        align-content: center;
        gap: 0.35rem;
        padding: 0.7rem 0.85rem;
        border-radius: 0.9rem;
        background: #eef2f5;
        color: #667287;
        font-size: 0.84rem;
        transition: background-color 0.2s ease, color 0.2s ease;
      }

      .status-slot.active {
        color: #25324f;
      }

      .loading-slot.active {
        background: #ecf2ff;
      }

      .validation-slot.active {
        background: #eef2f8;
      }

      .error-slot.active {
        background: #fff1f4;
        color: #9f304f;
      }

      .loading-indicator {
        height: 0.3rem;
        overflow: hidden;
        border-radius: 999px;
        background: rgba(34, 61, 115, 0.1);
      }

      .loading-indicator span {
        display: block;
        width: 38%;
        height: 100%;
        border-radius: inherit;
        background: linear-gradient(135deg, #00113a, #002366);
        animation: loading-slide 1.1s ease-in-out infinite;
      }

      .register-form {
        display: grid;
        gap: 0.9rem;
        margin-top: 0.2rem;
      }

      .field {
        display: grid;
        gap: 0.42rem;
      }

      .field > span {
        color: #566166;
        font-size: 0.68rem;
        font-weight: 800;
        letter-spacing: 0.14em;
        text-transform: uppercase;
      }

      input[type='email'],
      input[type='password'] {
        width: 100%;
        min-height: 3rem;
        padding: 0.8rem 0.95rem;
        border: 1px solid rgba(15, 23, 48, 0.1);
        border-radius: 0.95rem;
        background: #f1f4f7;
        color: #15203d;
        font-size: 0.95rem;
        transition: border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;
      }

      input[type='email']:focus,
      input[type='password']:focus {
        outline: none;
        border-color: rgba(0, 35, 102, 0.35);
        background: #ffffff;
        box-shadow: 0 0 0 4px rgba(0, 35, 102, 0.08);
      }

      small {
        color: #a33652;
        font-weight: 600;
      }

      button {
        width: 100%;
        min-height: 3.5rem;
        border: 0;
        border-radius: 1rem;
        background: linear-gradient(135deg, #00113a, #002366);
        color: #ffffff;
        font-size: 0.95rem;
        font-weight: 800;
        letter-spacing: 0.01em;
        cursor: pointer;
        box-shadow: 0 14px 26px rgba(0, 17, 58, 0.16);
      }

      button:disabled {
        cursor: not-allowed;
        opacity: 0.58;
        box-shadow: none;
      }

      .secondary-copy {
        margin: 0;
        color: #566166;
        font-size: 0.9rem;
        text-align: center;
        line-height: 1.7;
      }

      .secondary-copy a {
        color: #27417f;
        font-weight: 700;
        text-decoration: none;
      }

      @keyframes loading-slide {
        0% {
          transform: translateX(-110%);
        }

        100% {
          transform: translateX(320%);
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EnterpriseRegisterCardComponent {
  readonly form = input.required<RegisterFormGroup>();
  readonly submitting = input(false);
  readonly submitError = input<string | null>(null);

  readonly submitForm = output<void>();

  readonly hasValidationFeedback = computed(() => this.validationMessage() !== this.defaultValidationMessage);

  private readonly defaultValidationMessage =
    'Use a valid email and a strong password to create your client account.';

  readonly validationMessage = computed(() => {
    const controls = this.form().controls;

    if (controls.email.touched && controls.email.hasError('required')) {
      return 'Email is required before you can register.';
    }

    if (controls.email.touched && controls.email.hasError('email')) {
      return 'Enter a valid email address to continue.';
    }

    if (controls.password.touched && controls.password.hasError('required')) {
      return 'Password is required before you can register.';
    }

    if (
      controls.password.touched &&
      (controls.password.hasError('minlength') || controls.password.hasError('maxlength'))
    ) {
      return 'Password must be between 8 and 100 characters.';
    }

    if (controls.confirmPassword.touched && controls.confirmPassword.hasError('required')) {
      return 'Confirm your password to continue.';
    }

    if (this.showPasswordMismatch()) {
      return 'Passwords must match before you can register.';
    }

    return this.defaultValidationMessage;
  });

  showControlError(controlName: keyof RegisterFormControls, errorName: string): boolean {
    const control = this.form().controls[controlName];
    return Boolean(control.touched && control.hasError(errorName));
  }

  showPasswordMismatch(): boolean {
    const form = this.form();
    const confirmPasswordControl = form.controls.confirmPassword;
    return Boolean(confirmPasswordControl.touched && form.hasError('passwordMismatch'));
  }
}
