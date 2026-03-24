import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

import { AuthStateService } from '../../../core/auth/auth-state.service';
import { BookingFormComponent } from '../../booking/components/booking-form.component';
import { createBookingForm, toCreateBookingRequest } from '../../booking/models/booking-form.utils';
import { BookingCreateStore } from '../../booking/state/booking-create.store';
import { PublicNavbarComponent } from '../../../core/layout/public-navbar.component';
import { FlightDetailsPanelComponent } from '../components/flight-details-panel.component';
import { FlightEmptyStateComponent } from '../components/flight-empty-state.component';
import { parseFlightId } from '../models/flight-form.utils';
import { FlightDetailsStore } from '../state/flight-details.store';

@Component({
  selector: 'app-flight-details-page',
  imports: [PublicNavbarComponent, FlightDetailsPanelComponent, FlightEmptyStateComponent, BookingFormComponent],
  providers: [FlightDetailsStore, BookingCreateStore],
  template: `
    <section class="details-page">
      <div class="hero-shell">
        <app-public-navbar />
      </div>

      <section class="details-content">
        <button type="button" class="back-link" (click)="goBack()">Back to flights</button>

        @if (store.loading()) {
          <article class="loading-card"></article>
        } @else if (store.notFound()) {
          <app-flight-empty-state
            eyebrow="Not found"
            title="Flight not found"
            description="The selected flight does not exist or may have been removed."
          />
        } @else if (store.error()) {
          <div class="error-state">
            <app-flight-empty-state
              eyebrow="Load error"
              title="Unable to load this flight"
              [description]="store.error()!"
            />
            <button type="button" class="retry-button" (click)="retry()">Try again</button>
          </div>
        } @else if (store.flight(); as flight) {
          <div class="details-grid">
            <app-flight-details-panel [flight]="flight" [canEdit]="isAdmin()" (edit)="editFlight($event)" />

            @if (showBookingForm()) {
              <app-booking-form
                [form]="bookingForm"
                title="Reserve your seat"
                description="One booking reserves one seat. Passenger details are stored exactly as entered for this reservation."
                submitLabel="Confirm booking"
                [submitting]="bookingStore.submitting()"
                [errorMessage]="bookingStore.error()"
                [successMessage]="bookingStore.successMessage()"
                (submitForm)="submitBooking()"
              />
            } @else if (showLoginCta()) {
              <section class="login-prompt">
                <p class="eyebrow">Booking access</p>
                <h2>Sign in to reserve this flight</h2>
                <span>Booking is available for authenticated travelers. Sign in and return here to complete the reservation.</span>
                <button type="button" (click)="goToLogin()">Log in to book</button>
              </section>
            } @else {
              <app-flight-empty-state
                eyebrow="Booking unavailable"
                [title]="bookingUnavailableTitle()"
                [description]="bookingUnavailableDescription()"
              />
            }
          </div>
        } @else {
          <app-flight-empty-state
            eyebrow="Not found"
            title="Flight not found"
            description="The selected flight does not exist or may have been removed."
          />
        }
      </section>
    </section>
  `,
  styles: [
    `
      .details-page {
        min-height: 100vh;
        background: linear-gradient(180deg, var(--ega-navy) 0, var(--ega-navy) 12rem, #f8faff 12rem);
      }

      .details-content {
        width: min(1120px, calc(100% - 2rem));
        margin: 0 auto;
        padding: 2rem 0 4rem;
        display: grid;
        gap: 1rem;
      }

      .details-grid {
        display: grid;
        grid-template-columns: minmax(0, 1.4fr) minmax(320px, 0.9fr);
        gap: 1rem;
        align-items: start;
      }

      .back-link {
        justify-self: start;
        border: 0;
        border-radius: 999px;
        padding: 0.8rem 1.1rem;
        background: rgba(255, 255, 255, 0.14);
        color: white;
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

      .error-state {
        display: grid;
        gap: 1rem;
        justify-items: center;
      }

      .login-prompt {
        display: grid;
        gap: 0.8rem;
        padding: 1.8rem;
        border-radius: 34px;
        background: white;
        box-shadow: var(--ega-shadow);
      }

      .login-prompt .eyebrow {
        margin: 0;
        font-size: 0.74rem;
        font-weight: 700;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: var(--ega-blue);
      }

      .login-prompt h2 {
        margin: 0;
        color: var(--ega-navy);
      }

      .login-prompt span {
        color: var(--ega-text-soft);
      }

      .login-prompt button {
        justify-self: start;
        border: 0;
        border-radius: 999px;
        padding: 0.85rem 1.2rem;
        background: var(--ega-blue);
        color: white;
        font-weight: 700;
        cursor: pointer;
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

      @media (max-width: 640px) {
        .details-content {
          width: min(100% - 1.5rem, 1120px);
        }
      }

      @media (max-width: 980px) {
        .details-grid {
          grid-template-columns: 1fr;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FlightDetailsPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly authState = inject(AuthStateService);

  readonly store = inject(FlightDetailsStore);
  readonly bookingStore = inject(BookingCreateStore);
  readonly isAdmin = this.authState.isAdmin;
  readonly flightId = signal<number | null>(null);
  readonly bookingForm = createBookingForm();
  readonly showLoginCta = computed(() => !this.authState.isAuthenticated() && this.canBookCurrentFlight());
  readonly showBookingForm = computed(() => this.authState.isAuthenticated() && this.canBookCurrentFlight());
  readonly bookingUnavailableTitle = computed(() => {
    const flight = this.store.flight();

    if (!flight) {
      return 'Booking is unavailable';
    }

    if (flight.status !== 'SCHEDULED') {
      return 'This flight is not open for booking';
    }

    if (flight.availableSeats <= 0) {
      return 'This flight is sold out';
    }

    return 'Booking is unavailable';
  });
  readonly bookingUnavailableDescription = computed(() => {
    const flight = this.store.flight();

    if (!flight) {
      return 'The booking experience is unavailable until the flight details finish loading.';
    }

    if (flight.status !== 'SCHEDULED') {
      return 'Only scheduled flights can be booked in this phase-one experience.';
    }

    if (flight.availableSeats <= 0) {
      return 'There are no seats left for this flight right now.';
    }

    return 'Booking is unavailable for this flight right now.';
  });

  constructor() {
    this.store.reset();

    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = parseFlightId(params.get('id'));
      this.flightId.set(id);

      if (id === null) {
        this.store.markNotFound();
        return;
      }

      if (Number.isFinite(id)) {
        void this.store.load(id);
      }
    });
  }

  goBack(): void {
    void this.router.navigate(['/flights'], {
      queryParams: this.route.snapshot.queryParams
    });
  }

  editFlight(id: number): void {
    void this.router.navigate(['/app/admin/flights', id, 'edit']);
  }

  retry(): void {
    const id = this.flightId();

    if (id !== null) {
      void this.store.load(id);
    }
  }

  goToLogin(): void {
    void this.router.navigate(['/login'], {
      queryParams: { returnUrl: this.router.url }
    });
  }

  async submitBooking(): Promise<void> {
    const flight = this.store.flight();

    if (!flight || this.bookingForm.invalid || this.bookingStore.submitting()) {
      this.bookingForm.markAllAsTouched();
      return;
    }

    const booking = await this.bookingStore.create(toCreateBookingRequest(flight.id, this.bookingForm.getRawValue()));

    if (booking) {
      this.bookingForm.reset();
      void this.router.navigate(['/app/bookings', booking.id]);
    }
  }

  private canBookCurrentFlight(): boolean {
    const flight = this.store.flight();

    if (!flight) {
      return false;
    }

    return flight.status === 'SCHEDULED' && flight.availableSeats > 0;
  }
}
