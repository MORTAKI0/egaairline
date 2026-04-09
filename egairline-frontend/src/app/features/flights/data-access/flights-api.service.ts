import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Flight } from '../models/flight.model';
import { FlightSearchParams } from '../models/flight-search-params.model';
import { SaveFlightRequest } from '../models/save-flight-request.model';

@Injectable({
  providedIn: 'root'
})
export class FlightsApiService {
  private readonly http = inject(HttpClient);
  private readonly flightsBaseUrl = `${environment.apiBaseUrl}/flights`;

  list(): Observable<Flight[]> {
    return this.http.get<Flight[]>(this.flightsBaseUrl);
  }

  getById(id: number): Observable<Flight> {
    return this.http.get<Flight>(`${this.flightsBaseUrl}/${id}`);
  }

  search(params: FlightSearchParams): Observable<Flight[]> {
    let httpParams = new HttpParams();

    if (params.origin) {
      httpParams = httpParams.set('origin', params.origin);
    }

    if (params.destination) {
      httpParams = httpParams.set('destination', params.destination);
    }

    if (params.date) {
      httpParams = httpParams.set('date', params.date);
    }

    return this.http.get<Flight[]>(`${this.flightsBaseUrl}/search`, {
      params: httpParams
    });
  }

  create(payload: SaveFlightRequest): Observable<Flight> {
    return this.http.post<Flight>(this.flightsBaseUrl, payload);
  }

  update(id: number, payload: SaveFlightRequest): Observable<Flight> {
    return this.http.put<Flight>(`${this.flightsBaseUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.flightsBaseUrl}/${id}`);
  }
}
