import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

import { BookingDetailsPanelComponent } from '../components/booking-details-panel.component';
import { BookingEmptyStateComponent } from '../components/booking-empty-state.component';
import { parseBookingId } from '../models/booking-form.utils';
import { BookingDetailsStore } from '../state/booking-details.store';

@Component({
  selector: 'app-booking-details-page',
  imports: [BookingDetailsPanelComponent, BookingEmptyStateComponent],
  providers: [BookingDetailsStore],
  template: `
    <section class="details-page">
      <button type="button" class="back-link" (click)="goBack()">Back to bookings</button>

      @if (store.loading()) {
        <article class="loading-card"></article>
      } @else if (invalidRoute()) {
        <app-booking-empty-state
          eyebrow="Invalid booking"
          title="Booking id is invalid"
          description="The selected booking link is malformed. Return to your bookings and choose a valid reservation."
        />
      } @else if (store.notFound()) {
        <app-booking-empty-state
          eyebrow="Not found"
          title="Booking not found"
          description="This booking may not exist anymore or may not be visible from your account."
        />
      } @else if (store.forbidden()) {
        <app-booking-empty-state
          eyebrow="Access denied"
          title="You cannot open this booking"
          description="This reservation belongs to another traveler, or your session does not have permission to access it."
        />
      } @else if (store.unauthorized()) {
        <div class="state-wrap">
          <app-booking-empty-state
            eyebrow="Session required"
            title="Please sign in again"
            description="Your session has expired. Sign in to continue reviewing this booking."
          />
          <button type="button" class="retry-button" (click)="goToLogin()">Go to login</button>
        </div>
      } @else if (store.error()) {
        <div class="state-wrap">
          <app-booking-empty-state
            eyebrow="Load error"
            title="Unable to load this booking"
            [description]="store.error()!"
          />
          <button type="button" class="retry-button" (click)="retry()">Try again</button>
        </div>
      } @else if (store.booking(); as booking) {
        <app-booking-details-panel
          [booking]="booking"
          [showCancelAction]="store.cancellable()"
          [showCancelConfirmation]="showCancelConfirmation()"
          [busy]="store.cancelSubmitting()"
          [actionError]="store.actionError()"
          [successMessage]="store.cancellationSuccess()"
          (beginCancel)="showCancelConfirmation.set(true)"
          (dismissCancel)="showCancelConfirmation.set(false)"
          (confirmCancel)="confirmCancel()"
        />
      }
    </section>
  `,
  styles: [
    `
      .details-page,
      .state-wrap {
        display: grid;
        gap: 1rem;
      }

      .back-link,
      .retry-button {
        justify-self: start;
        border: 0;
        border-radius: 999px;
        padding: 0.8rem 1.1rem;
        background: #edf2ff;
        color: var(--ega-blue);
        font-weight: 700;
        cursor: pointer;
      }

      .loading-card {
        min-height: 320px;
        border-radius: 34px;
        background: linear-gradient(90deg, #edf2ff 25%, #f8faff 50%, #edf2ff 75%);
        background-size: 200% 100%;
        animation: shimmer 1.4s infinite linear;
      }

      .state-wrap {
        justify-items: center;
      }

      @keyframes shimmer {
        from {
          background-position: 200% 0;
        }

        to {
          background-position: -200% 0;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BookingDetailsPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly store = inject(BookingDetailsStore);
  readonly bookingId = signal<number | null>(null);
  readonly invalidRoute = signal(false);
  readonly showCancelConfirmation = signal(false);

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = parseBookingId(params.get('id'));
      this.bookingId.set(id);
      this.showCancelConfirmation.set(false);

      if (id === null) {
        this.invalidRoute.set(true);
        this.store.reset();
        return;
      }

      this.invalidRoute.set(false);
      void this.store.load(id);
    });
  }

  goBack(): void {
    void this.router.navigate(['/app/bookings']);
  }

  retry(): void {
    const id = this.bookingId();

    if (id !== null) {
      void this.store.load(id);
    }
  }

  goToLogin(): void {
    void this.router.navigate(['/login'], {
      queryParams: { returnUrl: this.router.url }
    });
  }

  async confirmCancel(): Promise<void> {
    const updatedBooking = await this.store.cancel();

    if (updatedBooking) {
      this.showCancelConfirmation.set(false);
    }
  }
}
