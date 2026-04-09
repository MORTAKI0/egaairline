import { BookingStatus } from './booking-status.model';

export interface Booking {
  id: number;
  bookingReference: string;
  flightId: number;
  userId: number;
  passengerFirstName: string;
  passengerLastName: string;
  status: BookingStatus;
  bookedAt: string;
  cancelledAt: string | null;
}
