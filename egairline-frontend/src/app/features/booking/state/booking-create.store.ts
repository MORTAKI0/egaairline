import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { BookingsApiService } from '../data-access/bookings-api.service';
import { BookingError } from '../models/booking-error.model';
import { Booking } from '../models/booking.model';
import { CreateBookingRequest } from '../models/create-booking-request.model';

@Injectable()
export class BookingCreateStore {
  private readonly bookingsApi = inject(BookingsApiService);

  readonly submitting = signal(false);
  readonly error = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  reset(): void {
    this.submitting.set(false);
    this.error.set(null);
    this.successMessage.set(null);
  }

  async create(payload: CreateBookingRequest): Promise<Booking | null> {
    this.submitting.set(true);
    this.error.set(null);
    this.successMessage.set(null);

    try {
      const booking = await firstValueFrom(this.bookingsApi.create(payload));
      this.successMessage.set('Booking confirmed. Your reservation is ready to review.');
      return booking;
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

      if (error.status === 400) {
        return backendError?.message ?? 'Please review the traveler details and try again.';
      }

      if (error.status === 401) {
        return 'Please sign in to complete this booking.';
      }

      if (error.status === 403) {
        return 'You are not allowed to create a booking from this session.';
      }

      if (error.status === 404) {
        return backendError?.message ?? 'This flight is no longer available.';
      }

      if (error.status === 409) {
        return backendError?.message ?? 'This booking can no longer be completed.';
      }

      if (error.status >= 500) {
        return 'Booking service is temporarily unavailable. Please try again later.';
      }
    }

    return 'Unable to complete this booking right now.';
  }
}
