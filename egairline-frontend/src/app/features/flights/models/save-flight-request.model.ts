import { FlightStatus } from './flight-status.model';

export interface SaveFlightRequest {
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  price: number;
  availableSeats: number;
  status: FlightStatus;
}
