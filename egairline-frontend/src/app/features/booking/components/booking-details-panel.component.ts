import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

import { Booking } from '../models/booking.model';
import { BookingCancelConfirmationComponent } from './booking-cancel-confirmation.component';
import { BookingStatusBadgeComponent } from './booking-status-badge.component';

@Component({
  selector: 'app-booking-details-panel',
  imports: [DatePipe, BookingStatusBadgeComponent, BookingCancelConfirmationComponent],
  template: `
    <article class="details-panel">
      <div class="hero">
        <div>
          <p class="eyebrow">Booking reference</p>
          <h1>{{ booking().bookingReference }}</h1>
          <span class="subhead">Passenger {{ fullName() }}</span>
        </div>

        <app-booking-status-badge [status]="booking().status" />
      </div>

      @if (successMessage()) {
        <p class="success-banner">{{ successMessage() }}</p>
      }

      @if (actionError()) {
        <p class="error-banner">{{ actionError() }}</p>
      }

      <section class="detail-grid">
        <article>
          <span>Flight id</span>
          <strong>{{ booking().flightId }}</strong>
        </article>

        <article>
          <span>Owner user id</span>
          <strong>{{ booking().userId }}</strong>
        </article>

        <article>
          <span>Booked at</span>
          <strong>{{ booking().bookedAt | date: 'EEEE, d MMMM y • HH:mm' }}</strong>
        </article>

        <article>
          <span>Cancelled at</span>
          <strong>{{ booking().cancelledAt ? (booking().cancelledAt | date: 'EEEE, d MMMM y • HH:mm') : 'Still active' }}</strong>
        </article>
      </section>

      @if (showCancelAction() && !showCancelConfirmation()) {
        <div class="actions">
          <button type="button" class="danger" [disabled]="busy()" (click)="beginCancel.emit()">
            {{ busy() ? 'Cancelling...' : cancelLabel() }}
          </button>
        </div>
      }

      @if (showCancelConfirmation()) {
        <app-booking-cancel-confirmation
          [busy]="busy()"
          [title]="'Cancel ' + booking().bookingReference + '?'"
          (dismiss)="dismissCancel.emit()"
          (confirm)="confirmCancel.emit()"
        />
      }
    </article>
  `,
  styles: [
    `
      .details-panel {
        display: grid;
        gap: 1.4rem;
        padding: 1.8rem;
        border-radius: 34px;
        background: white;
        box-shadow: var(--ega-shadow);
      }

      .hero {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        align-items: start;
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
        margin: 0.7rem 0 0.4rem;
        color: var(--ega-navy);
      }

      .subhead {
        color: var(--ega-text-soft);
      }

      .detail-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1rem;
      }

      article {
        padding: 1.1rem;
        border-radius: 22px;
        background: #f8faff;
      }

      span {
        display: block;
        margin-bottom: 0.45rem;
        font-size: 0.78rem;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--ega-text-soft);
      }

      strong {
        color: var(--ega-navy);
      }

      .actions {
        display: flex;
        justify-content: flex-end;
      }

      button {
        border: 0;
        border-radius: 999px;
        padding: 0.9rem 1.2rem;
        font-weight: 700;
        cursor: pointer;
      }

      .danger {
        background: #ffe9e8;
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
        color: #c5382d;
      }

      .success-banner {
        background: #ebf7ee;
        color: #24613d;
      }

      @media (max-width: 720px) {
        .hero {
          flex-direction: column;
        }

        .detail-grid {
          grid-template-columns: 1fr;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BookingDetailsPanelComponent {
  readonly booking = input.required<Booking>();
  readonly showCancelAction = input(false);
  readonly showCancelConfirmation = input(false);
  readonly cancelLabel = input('Cancel booking');
  readonly busy = input(false);
  readonly actionError = input<string | null>(null);
  readonly successMessage = input<string | null>(null);
  readonly fullName = computed(
    () => `${this.booking().passengerFirstName} ${this.booking().passengerLastName}`
  );

  readonly beginCancel = output<void>();
  readonly dismissCancel = output<void>();
  readonly confirmCancel = output<void>();
}
