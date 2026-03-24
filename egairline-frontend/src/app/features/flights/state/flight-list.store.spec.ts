import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { FlightsApiService } from '../data-access/flights-api.service';
import { FlightListStore } from './flight-list.store';

describe('FlightListStore', () => {
  it('loads the full list when no filters are present', async () => {
    const api = {
      list: vi.fn().mockReturnValue(
        of([
          {
            id: 1,
            flightNumber: 'AT201',
            origin: 'CASABLANCA',
            destination: 'PARIS',
            departureTime: '2026-03-20T08:00:00',
            arrivalTime: '2026-03-20T11:15:00',
            price: 250,
            availableSeats: 42,
            status: 'SCHEDULED'
          }
        ])
      ),
      search: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [FlightListStore, { provide: FlightsApiService, useValue: api }]
    });

    const store = TestBed.inject(FlightListStore);
    await store.load({});

    expect(api.list).toHaveBeenCalled();
    expect(api.search).not.toHaveBeenCalled();
    expect(store.flights().length).toBe(1);
  });

  it('uses the search endpoint when filters are provided', async () => {
    const api = {
      list: vi.fn(),
      search: vi.fn().mockReturnValue(of([]))
    };

    TestBed.configureTestingModule({
      providers: [FlightListStore, { provide: FlightsApiService, useValue: api }]
    });

    const store = TestBed.inject(FlightListStore);
    await store.load({ origin: 'CASABLANCA' });

    expect(api.search).toHaveBeenCalledWith({ origin: 'CASABLANCA' });
    expect(api.list).not.toHaveBeenCalled();
  });

  it('surfaces a safe error message when loading fails', async () => {
    const api = {
      list: vi.fn().mockReturnValue(throwError(() => new Error('boom'))),
      search: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [FlightListStore, { provide: FlightsApiService, useValue: api }]
    });

    const store = TestBed.inject(FlightListStore);
    await store.load({});

    expect(store.error()).toBe('Unable to load flights right now.');
    expect(store.flights()).toEqual([]);
  });
});
