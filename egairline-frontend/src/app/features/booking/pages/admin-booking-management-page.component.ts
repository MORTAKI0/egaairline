import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { BookingListComponent } from '../components/booking-list.component';
import { AdminBookingStore } from '../state/admin-booking.store';
import { BookingListStore } from '../state/booking-list.store';

@Component({
  selector: 'app-admin-booking-management-page',
  imports: [BookingListComponent],
  providers: [BookingListStore, AdminBookingStore],
  template: `
    <section class="bookings-page">
      <div class="page-header">
        <div>
          <p class="eyebrow">Admin bookings</p>
          <h1>Inspect and manage phase-one reservations</h1>
          <span>Review all bookings across the system and cancel confirmed reservations when operationally required.</span>
        </div>
      </div>

      @if (banner()) {
        <p class="banner">{{ banner() }}</p>
      }

      <app-booking-list
        [items]="listStore.items()"
        [loading]="listStore.loading()"
        [error]="listStore.error()"
        emptyEyebrow="Admin bookings"
        emptyTitle="No bookings in the system"
        emptyDescription="Reservations created by travelers will appear here for admin review."
        [showAdminCancel]="true"
        [actionBusy]="adminStore.submitting()"
        [pendingAdminCancelId]="pendingAdminCancelId()"
        (retry)="reload()"
        (view)="openDetails($event)"
        (adminCancel)="cancelBooking($event)"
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

      .banner {
        margin: 0;
        padding: 0.95rem 1rem;
        border-radius: 999px;
        background: #eaf6ea;
        color: #24613d;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminBookingManagementPageComponent {
  private readonly router = inject(Router);

  readonly listStore = inject(BookingListStore);
  readonly adminStore = inject(AdminBookingStore);
  readonly pendingAdminCancelId = signal<number | null>(null);
  readonly banner = signal<string | null>(null);

  constructor() {
    void this.listStore.loadAll();
  }

  reload(): void {
    void this.listStore.loadAll();
  }

  openDetails(id: number): void {
    void this.router.navigate(['/app/bookings', id]);
  }

  async cancelBooking(id: number): Promise<void> {
    this.pendingAdminCancelId.set(id);

    const updatedBooking = await this.adminStore.cancel(id);

    if (updatedBooking) {
      this.banner.set(`Booking ${updatedBooking.bookingReference} cancelled successfully.`);
      void this.listStore.loadAll();
    } else {
      this.banner.set(this.adminStore.error() ?? 'Unable to update this booking right now.');
    }

    this.pendingAdminCancelId.set(null);
  }
}
