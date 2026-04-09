import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { BookingsApiService } from '../data-access/bookings-api.service';
import { BookingError } from '../models/booking-error.model';
import { Booking } from '../models/booking.model';

@Injectable()
export class AdminBookingStore {
  private readonly bookingsApi = inject(BookingsApiService);

  readonly submitting = signal(false);
  readonly error = signal<string | null>(null);

  async cancel(id: number): Promise<Booking | null> {
    this.submitting.set(true);
    this.error.set(null);

    try {
      return await firstValueFrom(this.bookingsApi.updateStatus(id, { status: 'CANCELLED' }));
    } catch (error) {
      this.error.set(this.mapError(error));
      return null;
    } finally {
      this.submitting.set(false);
    }
  }

  private mapError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const backendError = error.error as Partial<BookingError> | null;

      if (error.status === 403) {
        return 'You do not have permission to manage bookings.';
      }

      if (error.status === 404) {
        return backendError?.message ?? 'The selected booking was not found.';
      }

      if (error.status === 409) {
        return backendError?.message ?? 'This booking cannot be changed anymore.';
      }

      if (error.status >= 500) {
        return 'Booking service is temporarily unavailable. Please try again later.';
      }

      return backendError?.message ?? 'Unable to update this booking right now.';
    }

    return 'Unable to update this booking right now.';
  }
}
