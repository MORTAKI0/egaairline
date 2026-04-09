import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { BookingsApiService } from '../data-access/bookings-api.service';
import { BookingError } from '../models/booking-error.model';
import { Booking } from '../models/booking.model';
import { BookingListItem } from '../models/booking-list-item.model';
import { toBookingListItem } from '../models/booking-form.utils';

@Injectable()
export class BookingListStore {
  private readonly bookingsApi = inject(BookingsApiService);

  readonly bookings = signal<Booking[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly emptyMessage = computed(() =>
    this.error() || this.bookings().length ? null : 'No bookings yet. Choose a flight to create your first reservation.'
  );
  readonly items = computed<BookingListItem[]>(() => this.bookings().map(toBookingListItem));

  async loadCurrentUser(): Promise<void> {
    await this.load(() => this.bookingsApi.listCurrentUser());
  }

  async loadAll(): Promise<void> {
    await this.load(() => this.bookingsApi.listAll());
  }

  private async load(source: () => ReturnType<BookingsApiService['listCurrentUser']>): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    try {
      this.bookings.set(await firstValueFrom(source()));
    } catch (error) {
      this.bookings.set([]);
      this.error.set(this.mapError(error));
    } finally {
      this.loading.set(false);
    }
  }

  private mapError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const backendError = error.error as Partial<BookingError> | null;

      if (error.status === 403) {
        return 'You do not have permission to view these bookings.';
      }

      if (error.status >= 500) {
        return 'Booking service is temporarily unavailable. Please try again later.';
      }

      return backendError?.message ?? 'Unable to load bookings right now.';
    }

    return 'Unable to load bookings right now.';
  }
}
