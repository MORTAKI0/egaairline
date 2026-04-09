import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { FlightsApiService } from '../data-access/flights-api.service';
import { Flight } from '../models/flight.model';

@Injectable()
export class FlightDetailsStore {
  private readonly flightsApi = inject(FlightsApiService);

  readonly flight = signal<Flight | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly notFound = signal(false);

  reset(): void {
    this.flight.set(null);
    this.loading.set(false);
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
        this.error.set('Unable to load the selected flight right now.');
      }
    } finally {
      this.loading.set(false);
    }
  }
}
