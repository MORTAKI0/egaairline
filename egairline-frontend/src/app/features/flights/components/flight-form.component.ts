import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';

import { FLIGHT_STATUS_OPTIONS } from '../models/flight-status.model';
import { FlightFormGroup } from '../models/flight-form.utils';

@Component({
  selector: 'app-flight-form',
  imports: [ReactiveFormsModule],
  template: `
    <section class="flight-form-shell">
      <div class="heading">
        <div>
          <p class="eyebrow">{{ eyebrow() }}</p>
          <h1>{{ title() }}</h1>
          <span>{{ description() }}</span>
        </div>
      </div>

      @if (errorMessage()) {
        <p class="error-banner">{{ errorMessage() }}</p>
      }

      <form class="flight-form" [formGroup]="form()" (ngSubmit)="submitForm.emit()">
        <label>
          <span>Flight number</span>
          <input type="text" formControlName="flightNumber" placeholder="AT201" />
          @if (showControlError('flightNumber', 'required')) {
            <small>Flight number is required.</small>
          } @else if (showControlError('flightNumber', 'maxlength')) {
            <small>Flight number must be 20 characters or less.</small>
          }
        </label>

        <label>
          <span>Origin</span>
          <input type="text" formControlName="origin" placeholder="CASABLANCA" />
          @if (showControlError('origin', 'required')) {
            <small>Origin is required.</small>
          } @else if (showControlError('origin', 'maxlength')) {
            <small>Origin must be 100 characters or less.</small>
          }
        </label>

        <label>
          <span>Destination</span>
          <input type="text" formControlName="destination" placeholder="PARIS" />
          @if (showControlError('destination', 'required')) {
            <small>Destination is required.</small>
          } @else if (showControlError('destination', 'maxlength')) {
            <small>Destination must be 100 characters or less.</small>
          }
        </label>

        <label>
          <span>Departure time</span>
          <input type="datetime-local" formControlName="departureTime" />
          @if (showControlError('departureTime', 'required')) {
            <small>Departure time is required.</small>
          }
        </label>

        <label>
          <span>Arrival time</span>
          <input type="datetime-local" formControlName="arrivalTime" />
          @if (showControlError('arrivalTime', 'required')) {
            <small>Arrival time is required.</small>
          }
        </label>

        <label>
          <span>Price</span>
          <input type="number" min="0" step="0.01" formControlName="price" placeholder="150.00" />
          @if (showControlError('price', 'required')) {
            <small>Price is required.</small>
          } @else if (showControlError('price', 'min')) {
            <small>Price must be zero or greater.</small>
          }
        </label>

        <label>
          <span>Available seats</span>
          <input type="number" min="0" step="1" formControlName="availableSeats" />
          @if (showControlError('availableSeats', 'required')) {
            <small>Available seats are required.</small>
          } @else if (
            showControlError('availableSeats', 'min') || showControlError('availableSeats', 'pattern')
          ) {
            <small>Available seats must be a whole number zero or greater.</small>
          }
        </label>

        <label>
          <span>Status</span>
          <select formControlName="status">
            <option value="">Select status</option>
            @for (status of statusOptions; track status) {
              <option [value]="status">{{ status }}</option>
            }
          </select>
          @if (showControlError('status', 'required')) {
            <small>Status is required.</small>
          }
        </label>

        @if (form().hasError('sameRoute') && form().touched) {
          <p class="error-banner">Origin and destination must be different.</p>
        }

        @if (form().hasError('invalidTimeline') && form().touched) {
          <p class="error-banner">Departure time must be before arrival time.</p>
        }

        <div class="actions">
          @if (secondaryActionLabel()) {
            <button type="button" class="secondary" [disabled]="submitting()" (click)="secondaryAction.emit()">
              {{ secondaryActionLabel() }}
            </button>
          }
          <button type="submit" [disabled]="submitting()">{{ submitLabel() }}</button>

          @if (showDelete()) {
            <button type="button" class="danger" [disabled]="submitting()" (click)="deleteFlight.emit()">
              Delete flight
            </button>
          }
        </div>
      </form>
    </section>
  `,
  styles: [
    `
      .flight-form-shell {
        display: grid;
        gap: 1.3rem;
        padding: 1.8rem;
        border-radius: 34px;
        background: white;
        box-shadow: var(--ega-shadow);
      }

      .eyebrow {
        margin: 0;
        font-size: 0.74rem;
        font-weight: 700;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: var(--ega-blue);
      }

      h1 {
        margin: 0.7rem 0 0.45rem;
        color: var(--ega-navy);
      }

      .heading span {
        color: var(--ega-text-soft);
      }

      .flight-form {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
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

      input,
      select {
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

      .error-banner {
        margin: 0;
        padding: 0.95rem 1rem;
        border-radius: 18px;
        background: #fff0ef;
      }

      .actions {
        grid-column: 1 / -1;
        display: flex;
        gap: 0.8rem;
        justify-content: flex-end;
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

      .danger {
        background: #ffe9e8;
        color: #c5382d;
      }

      @media (max-width: 800px) {
        .flight-form {
          grid-template-columns: 1fr;
        }

        .actions {
          flex-direction: column;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FlightFormComponent {
  readonly statusOptions = FLIGHT_STATUS_OPTIONS;

  readonly form = input.required<FlightFormGroup>();
  readonly eyebrow = input('Flight management');
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly submitLabel = input.required<string>();
  readonly secondaryActionLabel = input<string | null>(null);
  readonly submitting = input(false);
  readonly errorMessage = input<string | null>(null);
  readonly showDelete = input(false);

  readonly submitForm = output<void>();
  readonly secondaryAction = output<void>();
  readonly deleteFlight = output<void>();

  showControlError(
    controlName: keyof FlightFormGroup['controls'],
    errorName: string
  ): boolean {
    const control = this.form().controls[controlName];
    return Boolean(control?.touched && control.hasError(errorName));
  }
}
