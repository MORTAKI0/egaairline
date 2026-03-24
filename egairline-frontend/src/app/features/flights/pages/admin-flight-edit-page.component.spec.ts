import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { FlightsApiService } from '../data-access/flights-api.service';
import { AdminFlightEditPageComponent } from './admin-flight-edit-page.component';

describe('AdminFlightEditPageComponent', () => {
  it('shows not found for malformed ids and does not call the API', async () => {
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
        provideRouter([{ path: 'app/admin/flights/:id/edit', component: AdminFlightEditPageComponent }]),
        {
          provide: FlightsApiService,
          useValue: flightsApi
        }
      ]
    });

    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/app/admin/flights/not-a-number/edit', AdminFlightEditPageComponent);

    expect(flightsApi.getById).not.toHaveBeenCalled();
    expect(harness.routeNativeElement?.textContent).toContain('Flight not found');
  });

  it('renders not found when the flight API returns 404', async () => {
    const flightsApi = {
      getById: vi.fn().mockReturnValue(
        throwError(
          () =>
            new HttpErrorResponse({
              status: 404,
              error: { message: 'missing' }
            })
        )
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
        provideRouter([{ path: 'app/admin/flights/:id/edit', component: AdminFlightEditPageComponent }]),
        {
          provide: FlightsApiService,
          useValue: flightsApi
        }
      ]
    });

    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/app/admin/flights/25/edit', AdminFlightEditPageComponent);

    expect(flightsApi.getById).toHaveBeenCalledWith(25);
    expect(harness.routeNativeElement?.textContent).toContain('Flight not found');
  });

  it('uses in-app delete confirmation and deletes with a valid id only', async () => {
    const flightsApi = {
      getById: vi.fn().mockReturnValue(
        of({
          id: 31,
          flightNumber: 'AT331',
          origin: 'CASABLANCA',
          destination: 'ROME',
          departureTime: '2026-03-20T08:00:00',
          arrivalTime: '2026-03-20T11:00:00',
          price: 210,
          availableSeats: 25,
          status: 'SCHEDULED'
        })
      ),
      list: vi.fn(),
      search: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn().mockReturnValue(of(void 0))
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideRouter([
          { path: 'app/admin/flights', component: AdminFlightEditPageComponent },
          { path: 'app/admin/flights/:id/edit', component: AdminFlightEditPageComponent }
        ]),
        {
          provide: FlightsApiService,
          useValue: flightsApi
        }
      ]
    });

    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl(
      '/app/admin/flights/31/edit',
      AdminFlightEditPageComponent
    );

    component.showDeleteConfirmation.set(true);
    harness.detectChanges();

    const confirmButton = harness.routeNativeElement?.querySelector(
      '.confirmation-shell .danger'
    ) as HTMLButtonElement;
    confirmButton.click();
    await Promise.resolve();

    expect(flightsApi.delete).toHaveBeenCalledWith(31);
  });
});
