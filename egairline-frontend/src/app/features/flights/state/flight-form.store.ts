import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { FlightsApiService } from '../data-access/flights-api.service';
import { FlightError } from '../models/flight-error.model';
import { Flight } from '../models/flight.model';
import { SaveFlightRequest } from '../models/save-flight-request.model';

@Injectable()
export class FlightFormStore {
  private readonly flightsApi = inject(FlightsApiService);

  readonly flight = signal<Flight | null>(null);
  readonly loading = signal(false);
  readonly submitting = signal(false);
  readonly error = signal<string | null>(null);
  readonly notFound = signal(false);

  reset(): void {
    this.flight.set(null);
    this.loading.set(false);
    this.submitting.set(false);
    this.error.set(null);
    this.notFound.set(false);
  }

  markNotFound(): void {
    this.flight.set(null);
    this.loading.set(false);
    this.error.set(null);
    this.notFound.set(true);
  }

  async load(id: number): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    this.notFound.set(false);

    try {
      const flight = await firstValueFrom(this.flightsApi.getById(id));
      this.flight.set(flight);
    } catch (error) {
      this.flight.set(null);

      if (error instanceof HttpErrorResponse && error.status === 404) {
        this.notFound.set(true);
      } else {
        this.error.set('Unable to load this flight right now.');
      }
    } finally {
      this.loading.set(false);
    }
  }

  async create(payload: SaveFlightRequest): Promise<Flight | null> {
    this.submitting.set(true);
    this.error.set(null);

    try {
      return await firstValueFrom(this.flightsApi.create(payload));
    } catch (error) {
      this.error.set(this.mapMutationError(error));
      return null;
    } finally {
      this.submitting.set(false);
    }
  }

  async update(id: number, payload: SaveFlightRequest): Promise<Flight | null> {
    this.submitting.set(true);
    this.error.set(null);

    try {
      return await firstValueFrom(this.flightsApi.update(id, payload));
    } catch (error) {
      this.error.set(this.mapMutationError(error));
      return null;
    } finally {
      this.submitting.set(false);
    }
  }

  async delete(id: number): Promise<boolean> {
    this.submitting.set(true);
    this.error.set(null);

    try {
      await firstValueFrom(this.flightsApi.delete(id));
      return true;
    } catch (error) {
      this.error.set(this.mapMutationError(error));
      return false;
    } finally {
      this.submitting.set(false);
    }
  }

  private mapMutationError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const backendError = error.error as Partial<FlightError> | null;

      if (error.status === 400) {
        return backendError?.message ?? 'Please review the form and try again.';
      }

      if (error.status === 403) {
        return 'You do not have permission to manage flights.';
      }

      if (error.status === 404) {
        this.notFound.set(true);
        return 'The selected flight was not found.';
      }

      if (error.status >= 500) {
        return 'Flight service is temporarily unavailable. Please try again later.';
      }

      return backendError?.message ?? 'Unable to save this flight right now.';
    }

    return 'Unable to save this flight right now.';
  }
}
