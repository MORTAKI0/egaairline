import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { BookingListItem } from '../models/booking-list-item.model';
import { BookingEmptyStateComponent } from './booking-empty-state.component';
import { BookingStatusBadgeComponent } from './booking-status-badge.component';

@Component({
  selector: 'app-booking-list',
  imports: [DatePipe, BookingEmptyStateComponent, BookingStatusBadgeComponent],
  template: `
    <section class="booking-list-shell">
      @if (loading()) {
        <section class="loading-list" aria-label="Loading bookings">
          @for (item of [1, 2, 3]; track item) {
            <article class="loading-row"></article>
          }
        </section>
      } @else if (error()) {
        <section class="state-wrap">
          <app-booking-empty-state
            eyebrow="Load error"
            title="Bookings are unavailable"
            [description]="error()!"
          />
          <button type="button" class="retry-button" (click)="retry.emit()">Try again</button>
        </section>
      } @else if (!items().length) {
        <app-booking-empty-state
          [eyebrow]="emptyEyebrow()"
          [title]="emptyTitle()"
          [description]="emptyDescription()"
        />
      } @else {
        <section class="list-grid">
          @for (item of items(); track item.id) {
            <article class="booking-row">
              <div class="primary">
                <p>{{ item.bookingReference }}</p>
                <h3>{{ item.passengerName }}</h3>
                <span>Flight #{{ item.flightId }}</span>
              </div>

              <div class="meta">
                <article>
                  <span>Status</span>
                  <app-booking-status-badge [status]="item.status" />
                </article>
                <article>
                  <span>Booked</span>
                  <strong>{{ item.bookedAt | date: 'EEE, d MMM y • HH:mm' }}</strong>
                </article>
                <article>
                  <span>Cancelled</span>
                  <strong>{{ item.cancelledAt ? (item.cancelledAt | date: 'EEE, d MMM y • HH:mm') : 'Active' }}</strong>
                </article>
              </div>

              <div class="actions">
                <button type="button" class="secondary" (click)="view.emit(item.id)">View booking</button>
                @if (showAdminCancel() && item.cancellable) {
                  <button
                    type="button"
                    class="danger"
                    [disabled]="pendingAdminCancelId() === item.id && actionBusy()"
                    (click)="adminCancel.emit(item.id)"
                  >
                    {{ pendingAdminCancelId() === item.id && actionBusy() ? 'Updating...' : 'Cancel booking' }}
                  </button>
                }
              </div>
            </article>
          }
        </section>
      }
    </section>
  `,
  styles: [
    `
      .booking-list-shell,
      .list-grid,
      .state-wrap {
        display: grid;
        gap: 1rem;
      }

      .booking-row {
        padding: 1.25rem;
        display: grid;
        grid-template-columns: minmax(0, 1.1fr) minmax(0, 1.4fr) auto;
        gap: 1rem;
        align-items: center;
        border-radius: 28px;
        background: white;
        box-shadow: 0 18px 35px rgba(8, 21, 61, 0.08);
      }

      .primary p,
      .primary span,
      .meta span {
        display: block;
        color: var(--ega-text-soft);
        font-size: 0.76rem;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }

      .primary p {
        margin: 0;
        color: var(--ega-blue);
      }

      .primary h3 {
        margin: 0.55rem 0;
        color: var(--ega-navy);
      }

      .meta {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 0.75rem;
      }

      .meta article {
        padding: 0.9rem;
        border-radius: 20px;
        background: #f8faff;
      }

      .meta strong {
        color: var(--ega-navy);
      }

      .actions {
        display: flex;
        gap: 0.65rem;
        align-items: center;
      }

      button {
        border: 0;
        border-radius: 999px;
        padding: 0.8rem 1rem;
        font-weight: 700;
        cursor: pointer;
      }

      .secondary {
        background: #edf2ff;
        color: var(--ega-blue);
      }

      .danger {
        background: #ffe9e8;
        color: #c5382d;
      }

      button:disabled {
        opacity: 0.7;
        cursor: progress;
      }

      .loading-list {
        display: grid;
        gap: 1rem;
      }

      .loading-row {
        min-height: 150px;
        border-radius: 28px;
        background: linear-gradient(90deg, #edf2ff 25%, #f8faff 50%, #edf2ff 75%);
        background-size: 200% 100%;
        animation: shimmer 1.4s infinite linear;
      }

      .state-wrap {
        justify-items: center;
      }

      .retry-button {
        border: 0;
        border-radius: 999px;
        padding: 0.85rem 1.2rem;
        background: var(--ega-blue);
        color: white;
        font-weight: 700;
        cursor: pointer;
      }

      @keyframes shimmer {
        from {
          background-position: 200% 0;
        }

        to {
          background-position: -200% 0;
        }
      }

      @media (max-width: 980px) {
        .booking-row,
        .meta {
          grid-template-columns: 1fr;
        }

        .actions {
          flex-wrap: wrap;
        }
      }

      @media (max-width: 640px) {
        .actions button {
          width: 100%;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BookingListComponent {
  readonly items = input.required<BookingListItem[]>();
  readonly loading = input(false);
  readonly error = input<string | null>(null);
  readonly emptyEyebrow = input('Bookings');
  readonly emptyTitle = input('No bookings yet');
  readonly emptyDescription = input('Choose a flight to create your first reservation.');
  readonly showAdminCancel = input(false);
  readonly actionBusy = input(false);
  readonly pendingAdminCancelId = input<number | null>(null);

  readonly retry = output<void>();
  readonly view = output<number>();
  readonly adminCancel = output<number>();
}
