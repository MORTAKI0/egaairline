import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { BookingListComponent } from '../components/booking-list.component';
import { BookingListStore } from '../state/booking-list.store';

@Component({
  selector: 'app-booking-list-page',
  imports: [BookingListComponent],
  providers: [BookingListStore],
  template: `
    <section class="bookings-page">
      <div class="page-header">
        <div>
          <p class="eyebrow">My bookings</p>
          <h1>Your active and past reservations</h1>
          <span>Review confirmed trips, cancelled bookings, and jump into the full reservation details.</span>
        </div>
      </div>

      <app-booking-list
        [items]="store.items()"
        [loading]="store.loading()"
        [error]="store.error()"
        emptyEyebrow="Ready to travel"
        emptyTitle="No bookings yet"
        emptyDescription="Browse the flight catalog and confirm your first EGAairline reservation."
        (retry)="reload()"
        (view)="openDetails($event)"
      />
    </section>
  `,
  styles: [
    `
      .bookings-page {
        display: grid;
        gap: 1.25rem;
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
        margin: 0.75rem 0 0.5rem;
        color: var(--ega-navy);
      }

      span {
        color: var(--ega-text-soft);
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BookingListPageComponent {
  private readonly router = inject(Router);

  readonly store = inject(BookingListStore);

  constructor() {
    void this.store.loadCurrentUser();
  }

  reload(): void {
    void this.store.loadCurrentUser();
  }

  openDetails(id: number): void {
    void this.router.navigate(['/app/bookings', id]);
  }
}
