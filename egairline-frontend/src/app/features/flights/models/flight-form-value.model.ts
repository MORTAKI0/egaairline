import { FlightStatus } from './flight-status.model';

export interface FlightFormValue {
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  price: number | null;
  availableSeats: number | null;
  status: FlightStatus | '';
}
