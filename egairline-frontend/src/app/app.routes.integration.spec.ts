import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideLocationMocks } from '@angular/common/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';

import { routes } from './app.routes';
import { AuthStateService } from './core/auth/auth-state.service';
import { FlightsApiService } from './features/flights/data-access/flights-api.service';

describe('Flight route integration', () => {
  const flightsApi = {
    getById: vi.fn().mockReturnValue(
      of({
        id: 1,
        flightNumber: 'AT201',
        origin: 'CASABLANCA',
        destination: 'PARIS',
        departureTime: '2026-03-20T08:00:00',
        arrivalTime: '2026-03-20T11:00:00',
        price: 220,
        availableSeats: 20,
        status: 'SCHEDULED'
      })
    ),
    list: vi.fn().mockReturnValue(of([])),
    search: vi.fn().mockReturnValue(of([])),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn()
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('keeps /flights public', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideLocationMocks(),
        provideRouter(routes),
        {
          provide: FlightsApiService,
          useValue: flightsApi
        },
        {
          provide: AuthStateService,
          useValue: {
            initialize: () => Promise.resolve(),
            isAuthenticated: signal(false),
            isAdmin: signal(false),
            token: signal(null),
            currentUser: signal(null)
          }
        }
      ]
    });

    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/flights');

    expect(harness.routeNativeElement?.textContent).toContain('Browse and search the EGAairline network');
  });

  it('keeps /register public', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideLocationMocks(),
        provideRouter(routes),
        {
          provide: FlightsApiService,
          useValue: flightsApi
        },
        {
          provide: AuthStateService,
          useValue: {
            initialize: () => Promise.resolve(),
            isAuthenticated: signal(false),
            isAdmin: signal(false),
            token: signal(null),
            currentUser: signal(null)
          }
        }
      ]
    });

    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/register');

    expect(harness.routeNativeElement?.textContent).toContain('Create your account');
  });

  it('redirects unauthenticated admin access to login', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideLocationMocks(),
        provideRouter(routes),
        {
          provide: FlightsApiService,
          useValue: flightsApi
        },
        {
          provide: AuthStateService,
          useValue: {
            initialize: () => Promise.resolve(),
            isAuthenticated: signal(false),
            isAdmin: signal(false),
            token: signal(null),
            currentUser: signal(null)
          }
        }
      ]
    });

    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/app/admin/flights');

    const router = TestBed.inject(Router);
    expect(router.url).toContain('/login');
  });

  it('redirects authenticated non-admin users from admin flights to /app', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideLocationMocks(),
        provideRouter(routes),
        {
          provide: FlightsApiService,
          useValue: flightsApi
        },
        {
          provide: AuthStateService,
          useValue: {
            initialize: () => Promise.resolve(),
            isAuthenticated: signal(true),
            isAdmin: signal(false),
            token: signal('token'),
            currentUser: signal({ id: 1, email: 'client@ega.test', role: 'CLIENT' })
          }
        }
      ]
    });

    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/app/admin/flights');

    const router = TestBed.inject(Router);
    expect(router.url).toBe('/app');
  });
});
