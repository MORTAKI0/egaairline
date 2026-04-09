import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { AuthStateService } from '../../../core/auth/auth-state.service';
import { BookingsApiService } from '../data-access/bookings-api.service';
import { BookingDetailsPageComponent } from './booking-details-page.component';

describe('BookingDetailsPageComponent', () => {
  it('shows invalid state for malformed ids without calling the API', async () => {
    const bookingsApi = {
      create: vi.fn(),
      listCurrentUser: vi.fn(),
      getById: vi.fn(),
      cancel: vi.fn(),
      listAll: vi.fn(),
      updateStatus: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideRouter([{ path: 'app/bookings/:id', component: BookingDetailsPageComponent }]),
        {
          provide: BookingsApiService,
          useValue: bookingsApi
        },
        {
          provide: AuthStateService,
          useValue: {
            isAuthenticated: signal(true),
            isAdmin: signal(false),
            initialize: () => Promise.resolve()
          }
        }
      ]
    });

    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/app/bookings/not-a-number', BookingDetailsPageComponent);

    expect(bookingsApi.getById).not.toHaveBeenCalled();
    expect(harness.routeNativeElement?.textContent).toContain('Booking id is invalid');
  });

  it('shows retry state when booking load fails and retries successfully', async () => {
    const bookingsApi = {
      create: vi.fn(),
      listCurrentUser: vi.fn(),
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
            id: 12,
            bookingReference: 'BKG-ABC1234567',
            flightId: 4,
            userId: 8,
            passengerFirstName: 'Amine',
            passengerLastName: 'El Idrissi',
            status: 'CONFIRMED',
            bookedAt: '2026-03-20T08:00:00',
            cancelledAt: null
          })
        ),
      cancel: vi.fn(),
      listAll: vi.fn(),
      updateStatus: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideRouter([{ path: 'app/bookings/:id', component: BookingDetailsPageComponent }]),
        {
          provide: BookingsApiService,
          useValue: bookingsApi
        },
        {
          provide: AuthStateService,
          useValue: {
            isAuthenticated: signal(true),
            isAdmin: signal(false),
            initialize: () => Promise.resolve()
          }
        }
      ]
    });

    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/app/bookings/12', BookingDetailsPageComponent);

    expect(harness.routeNativeElement?.textContent).toContain('Unable to load this booking');

    const retryButton = harness.routeNativeElement?.querySelector('.retry-button') as HTMLButtonElement;
    retryButton.click();
    await Promise.resolve();
    harness.detectChanges();

    expect(bookingsApi.getById).toHaveBeenCalledTimes(2);
    expect(harness.routeNativeElement?.textContent).toContain('BKG-ABC1234567');
  });
});
