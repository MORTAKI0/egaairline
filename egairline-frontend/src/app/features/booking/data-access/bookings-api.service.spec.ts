import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { BookingsApiService } from './bookings-api.service';

describe('BookingsApiService', () => {
  let service: BookingsApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });

    service = TestBed.inject(BookingsApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('posts booking creation payloads to the write endpoint', () => {
    const payload = {
      flightId: 12,
      passengerFirstName: 'Amine',
      passengerLastName: 'El Idrissi'
    };

    service.create(payload).subscribe();

    const request = httpMock.expectOne('http://localhost:8080/api/v1/bookings');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(payload);
    request.flush({ id: 1 });
  });

  it('requests the current user bookings list', () => {
    service.listCurrentUser().subscribe();

    const request = httpMock.expectOne('http://localhost:8080/api/v1/bookings/me');
    expect(request.request.method).toBe('GET');
    request.flush([]);
  });

  it('patches admin booking status updates to the admin endpoint', () => {
    service.updateStatus(9, { status: 'CANCELLED' }).subscribe();

    const request = httpMock.expectOne('http://localhost:8080/api/v1/bookings/9/status');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ status: 'CANCELLED' });
    request.flush({ id: 9, status: 'CANCELLED' });
  });
});
