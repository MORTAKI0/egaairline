import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { FlightsApiService } from '../data-access/flights-api.service';
import { Flight } from '../models/flight.model';
import { FlightSearchParams } from '../models/flight-search-params.model';

@Injectable()
export class FlightListStore {
  private readonly flightsApi = inject(FlightsApiService);

  readonly flights = signal<Flight[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly filters = signal<FlightSearchParams>({});

  async load(filters: FlightSearchParams = {}): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    this.filters.set(filters);

    try {
      const results = this.hasFilters(filters)
        ? await firstValueFrom(this.flightsApi.search(filters))
        : await firstValueFrom(this.flightsApi.list());

      this.flights.set(results);
    } catch (error) {
      this.flights.set([]);
      this.error.set(this.mapListError(error));
    } finally {
      this.loading.set(false);
    }
  }

  private hasFilters(filters: FlightSearchParams): boolean {
    return Boolean(filters.origin || filters.destination || filters.date);
  }

  private mapListError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status >= 500) {
        return 'Flight service is temporarily unavailable. Please try again later.';
      }

      return 'Unable to load flights right now.';
    }

    return 'Unable to load flights right now.';
  }
}
