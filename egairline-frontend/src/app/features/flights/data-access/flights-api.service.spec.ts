import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { FlightsApiService } from './flights-api.service';

describe('FlightsApiService', () => {
  let service: FlightsApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });

    service = TestBed.inject(FlightsApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('requests the flight list', () => {
    service.list().subscribe();

    const request = httpMock.expectOne('http://localhost:8080/api/v1/flights');
    expect(request.request.method).toBe('GET');
    request.flush([]);
  });

  it('builds search query params only for provided filters', () => {
    service.search({ origin: 'CASABLANCA', date: '2026-03-20' }).subscribe();

    const request = httpMock.expectOne(
      (candidate) =>
        candidate.url === 'http://localhost:8080/api/v1/flights/search' &&
        candidate.params.get('origin') === 'CASABLANCA' &&
        candidate.params.get('date') === '2026-03-20' &&
        !candidate.params.has('destination')
    );

    expect(request.request.method).toBe('GET');
    request.flush([]);
  });

  it('posts flight creation payloads to the write endpoint', () => {
    const payload = {
      flightNumber: 'AT201',
      origin: 'CASABLANCA',
      destination: 'PARIS',
      departureTime: '2026-03-20T08:00:00',
      arrivalTime: '2026-03-20T11:15:00',
      price: 250,
      availableSeats: 42,
      status: 'SCHEDULED' as const
    };

    service.create(payload).subscribe();

    const request = httpMock.expectOne('http://localhost:8080/api/v1/flights');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(payload);
    request.flush(payload);
  });
});
