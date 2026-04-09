import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';

import { BookingFormGroup } from '../models/booking-form.utils';

@Component({
  selector: 'app-booking-form',
  imports: [ReactiveFormsModule],
  template: `
    <section class="booking-form-shell">
      <div class="heading">
        <div>
          <p class="eyebrow">{{ eyebrow() }}</p>
          <h2>{{ title() }}</h2>
          <span>{{ description() }}</span>
        </div>
      </div>

      @if (successMessage()) {
        <p class="success-banner">{{ successMessage() }}</p>
      }

      @if (errorMessage()) {
        <p class="error-banner">{{ errorMessage() }}</p>
      }

      <form class="booking-form" [formGroup]="form()" (ngSubmit)="submitForm.emit()">
        <label>
          <span>Passenger first name</span>
          <input type="text" formControlName="passengerFirstName" placeholder="Amine" />
          @if (showControlError('passengerFirstName', 'required')) {
            <small>Passenger first name is required.</small>
          } @else if (showControlError('passengerFirstName', 'maxlength')) {
            <small>Passenger first name must be 100 characters or less.</small>
          }
        </label>

        <label>
          <span>Passenger last name</span>
          <input type="text" formControlName="passengerLastName" placeholder="El Idrissi" />
          @if (showControlError('passengerLastName', 'required')) {
            <small>Passenger last name is required.</small>
          } @else if (showControlError('passengerLastName', 'maxlength')) {
            <small>Passenger last name must be 100 characters or less.</small>
          }
        </label>

        <div class="actions">
          @if (secondaryActionLabel()) {
            <button type="button" class="secondary" [disabled]="submitting()" (click)="secondaryAction.emit()">
              {{ secondaryActionLabel() }}
            </button>
          }
          <button type="submit" [disabled]="submitting()">{{ submitting() ? 'Confirming...' : submitLabel() }}</button>
        </div>
      </form>
    </section>
  `,
  styles: [
    `
      .booking-form-shell {
        display: grid;
        gap: 1rem;
        padding: 1.6rem;
        border-radius: 30px;
        background: white;
        box-shadow: 0 18px 35px rgba(8, 21, 61, 0.08);
      }

      .eyebrow {
        margin: 0;
        font-size: 0.74rem;
        font-weight: 700;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: var(--ega-blue);
      }

      h2 {
        margin: 0.65rem 0 0.4rem;
        color: var(--ega-navy);
      }

      .heading span {
        color: var(--ega-text-soft);
      }

      .booking-form {
        display: grid;
        gap: 1rem;
      }

      label {
        display: grid;
        gap: 0.45rem;
      }

      label span {
        font-size: 0.78rem;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--ega-text-soft);
      }

      input {
        width: 100%;
        min-height: 52px;
        padding: 0.85rem 1rem;
        border: 1px solid var(--ega-border);
        border-radius: 18px;
        background: #f8faff;
        color: var(--ega-text);
      }

      small,
      .error-banner {
        color: #c5382d;
      }

      .error-banner,
      .success-banner {
        margin: 0;
        padding: 0.95rem 1rem;
        border-radius: 18px;
      }

      .error-banner {
        background: #fff0ef;
      }

      .success-banner {
        background: #ebf7ee;
        color: #24613d;
      }

      .actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.8rem;
      }

      button {
        border: 0;
        border-radius: 999px;
        padding: 0.9rem 1.3rem;
        font-weight: 700;
        cursor: pointer;
      }

      button[type='submit'] {
        background: var(--ega-blue);
        color: white;
      }

      .secondary {
        background: #edf2ff;
        color: var(--ega-blue);
      }

      button:disabled {
        cursor: progress;
        opacity: 0.72;
      }

      @media (max-width: 720px) {
        .actions {
          flex-direction: column;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BookingFormComponent {
  readonly form = input.required<BookingFormGroup>();
  readonly eyebrow = input('Book this flight');
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly submitLabel = input('Confirm booking');
  readonly secondaryActionLabel = input<string | null>(null);
  readonly submitting = input(false);
  readonly errorMessage = input<string | null>(null);
  readonly successMessage = input<string | null>(null);

  readonly submitForm = output<void>();
  readonly secondaryAction = output<void>();

  showControlError(
    controlName: keyof BookingFormGroup['controls'],
    errorName: string
  ): boolean {
    const control = this.form().controls[controlName];
    return Boolean(control.touched && control.hasError(errorName));
  }
}
