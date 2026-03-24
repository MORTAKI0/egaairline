import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { signal } from '@angular/core';
import { vi } from 'vitest';

import { AuthStateService } from '../../../core/auth/auth-state.service';
import { FlightsApiService } from '../data-access/flights-api.service';
import { FlightDetailsPageComponent } from './flight-details-page.component';

describe('FlightDetailsPageComponent', () => {
  it('shows not found for malformed ids without calling the API', async () => {
    const flightsApi = {
      getById: vi.fn(),
      list: vi.fn(),
      search: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideRouter([{ path: 'flights/:id', component: FlightDetailsPageComponent }]),
        {
          provide: FlightsApiService,
          useValue: flightsApi
        },
        {
          provide: AuthStateService,
          useValue: {
            isAuthenticated: signal(false),
            isAdmin: signal(false),
            initialize: () => Promise.resolve()
          }
        }
      ]
    });

    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/flights/not-a-number', FlightDetailsPageComponent);

    expect(flightsApi.getById).not.toHaveBeenCalled();
    expect(harness.routeNativeElement?.textContent).toContain('Flight not found');
  });

  it('offers retry when loading fails and retries the request', async () => {
    const flightsApi = {
      getById: vi
        .fn()
        .mockReturnValueOnce(
          throwError(
            () =>
              new HttpErrorResponse({
                status: 500,
                error: { message: 'service down' }
              })
          )
        )
        .mockReturnValueOnce(
          of({
            id: 22,
            flightNumber: 'AT222',
            origin: 'CASABLANCA',
            destination: 'MADRID',
            departureTime: '2026-03-20T08:00:00',
            arrivalTime: '2026-03-20T10:00:00',
            price: 180,
            availableSeats: 29,
            status: 'SCHEDULED'
          })
        ),
      list: vi.fn(),
      search: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideRouter([{ path: 'flights/:id', component: FlightDetailsPageComponent }]),
        {
          provide: FlightsApiService,
          useValue: flightsApi
        },
        {
          provide: AuthStateService,
          useValue: {
            isAuthenticated: signal(true),
            isAdmin: signal(true),
            initialize: () => Promise.resolve()
          }
        }
      ]
    });

    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/flights/22', FlightDetailsPageComponent);
    expect(harness.routeNativeElement?.textContent).toContain('Unable to load this flight');

    const retryButton = harness.routeNativeElement?.querySelector('.retry-button') as HTMLButtonElement;
    retryButton.click();
    await Promise.resolve();
    harness.detectChanges();

    expect(flightsApi.getById).toHaveBeenCalledTimes(2);
    expect(harness.routeNativeElement?.textContent).toContain('AT222');
  });
});
