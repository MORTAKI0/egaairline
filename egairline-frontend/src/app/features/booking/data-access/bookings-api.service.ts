import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Booking } from '../models/booking.model';
import { CreateBookingRequest } from '../models/create-booking-request.model';
import { UpdateBookingStatusRequest } from '../models/update-booking-status-request.model';

@Injectable({
  providedIn: 'root'
})
export class BookingsApiService {
  private readonly http = inject(HttpClient);
  private readonly bookingsBaseUrl = `${environment.apiBaseUrl}/bookings`;

  create(payload: CreateBookingRequest): Observable<Booking> {
    return this.http.post<Booking>(this.bookingsBaseUrl, payload);
  }

  listCurrentUser(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.bookingsBaseUrl}/me`);
  }

  getById(id: number): Observable<Booking> {
    return this.http.get<Booking>(`${this.bookingsBaseUrl}/${id}`);
  }

  cancel(id: number): Observable<Booking> {
    return this.http.post<Booking>(`${this.bookingsBaseUrl}/${id}/cancel`, {});
  }

  listAll(): Observable<Booking[]> {
    return this.http.get<Booking[]>(this.bookingsBaseUrl);
  }

  updateStatus(id: number, payload: UpdateBookingStatusRequest): Observable<Booking> {
    return this.http.patch<Booking>(`${this.bookingsBaseUrl}/${id}/status`, payload);
  }
}
