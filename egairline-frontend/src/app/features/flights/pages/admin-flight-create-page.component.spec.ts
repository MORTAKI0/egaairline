import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';

import { FlightsApiService } from '../data-access/flights-api.service';
import { AdminFlightCreatePageComponent } from './admin-flight-create-page.component';

describe('AdminFlightCreatePageComponent', () => {
  it('submits a valid flight and navigates back to admin management', async () => {
    const flightsApi = {
      getById: vi.fn(),
      list: vi.fn(),
      search: vi.fn(),
      create: vi.fn().mockReturnValue(
        of({
          id: 41,
          flightNumber: 'AT441',
          origin: 'CASABLANCA',
          destination: 'LISBON',
          departureTime: '2026-03-20T08:00:00',
          arrivalTime: '2026-03-20T09:30:00',
          price: 140,
          availableSeats: 36,
          status: 'SCHEDULED'
        })
      ),
      update: vi.fn(),
      delete: vi.fn()
    };
    const router = {
      navigate: vi.fn().mockResolvedValue(true)
    };

    TestBed.configureTestingModule({
      imports: [AdminFlightCreatePageComponent],
      providers: [
        provideHttpClient(),
        {
          provide: FlightsApiService,
          useValue: flightsApi
        },
        {
          provide: Router,
          useValue: router
        }
      ]
    });

    const fixture = TestBed.createComponent(AdminFlightCreatePageComponent);
    const component = fixture.componentInstance;

    component.flightForm.setValue({
      flightNumber: 'at441',
      origin: 'casablanca',
      destination: 'lisbon',
      departureTime: '2026-03-20T08:00',
      arrivalTime: '2026-03-20T09:30',
      price: 140,
      availableSeats: 36,
      status: 'SCHEDULED'
    });

    await component.submit();

    expect(flightsApi.create).toHaveBeenCalledWith({
      flightNumber: 'AT441',
      origin: 'CASABLANCA',
      destination: 'LISBON',
      departureTime: '2026-03-20T08:00:00',
      arrivalTime: '2026-03-20T09:30:00',
      price: 140,
      availableSeats: 36,
      status: 'SCHEDULED'
    });
    expect(router.navigate).toHaveBeenCalledWith(['/app/admin/flights'], {
      state: { message: 'Flight AT441 created successfully.' }
    });
  });
});
