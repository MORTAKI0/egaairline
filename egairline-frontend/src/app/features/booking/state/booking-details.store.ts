import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { BookingsApiService } from '../data-access/bookings-api.service';
import { BookingError } from '../models/booking-error.model';
import { Booking } from '../models/booking.model';

@Injectable()
export class BookingDetailsStore {
  private readonly bookingsApi = inject(BookingsApiService);

  readonly booking = signal<Booking | null>(null);
  readonly loading = signal(false);
  readonly cancelSubmitting = signal(false);
  readonly error = signal<string | null>(null);
  readonly actionError = signal<string | null>(null);
  readonly notFound = signal(false);
  readonly forbidden = signal(false);
  readonly unauthorized = signal(false);
  readonly cancellationSuccess = signal<string | null>(null);
  readonly cancellable = computed(() => this.booking()?.status === 'CONFIRMED');

  reset(): void {
    this.booking.set(null);
    this.loading.set(false);
    this.cancelSubmitting.set(false);
    this.error.set(null);
    this.actionError.set(null);
    this.notFound.set(false);
    this.forbidden.set(false);
    this.unauthorized.set(false);
    this.cancellationSuccess.set(null);
  }

  async load(id: number): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    this.actionError.set(null);
    this.notFound.set(false);
    this.forbidden.set(false);
    this.unauthorized.set(false);
    this.cancellationSuccess.set(null);

    try {
      this.booking.set(await firstValueFrom(this.bookingsApi.getById(id)));
    } catch (error) {
      this.booking.set(null);
      this.mapLoadError(error);
    } finally {
      this.loading.set(false);
    }
  }

  async cancel(): Promise<Booking | null> {
    const booking = this.booking();

    if (!booking || this.cancelSubmitting() || booking.status !== 'CONFIRMED') {
      return null;
    }

    this.cancelSubmitting.set(true);
    this.actionError.set(null);
    this.cancellationSuccess.set(null);

    try {
      const updatedBooking = await firstValueFrom(this.bookingsApi.cancel(booking.id));
      this.booking.set(updatedBooking);
      this.cancellationSuccess.set('Booking cancelled successfully.');
      return updatedBooking;
    } catch (error) {
      this.actionError.set(this.mapActionError(error));
      return null;
    } finally {
      this.cancelSubmitting.set(false);
    }
  }

  private mapLoadError(error: unknown): void {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 401) {
        this.unauthorized.set(true);
        return;
      }

      if (error.status === 403) {
        this.forbidden.set(true);
        return;
      }

      if (error.status === 404) {
        this.notFound.set(true);
        return;
      }
    }

    this.error.set(this.mapActionError(error));
  }

  private mapActionError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const backendError = error.error as Partial<BookingError> | null;

      if (error.status === 400) {
        return backendError?.message ?? 'Please review the request and try again.';
      }

      if (error.status === 401) {
        return 'Please sign in again to continue.';
      }

      if (error.status === 403) {
        return 'You are not allowed to update this booking.';
      }

      if (error.status === 404) {
        return backendError?.message ?? 'This booking could not be found.';
      }

      if (error.status === 409) {
        return backendError?.message ?? 'This booking cannot be updated anymore.';
      }

      if (error.status >= 500) {
        return 'Booking service is temporarily unavailable. Please try again later.';
      }

      return backendError?.message ?? 'Unable to load this booking right now.';
    }

    return 'Unable to load this booking right now.';
  }
}
