import { Booking } from './booking.model';

export interface BookingListItem {
  id: number;
  bookingReference: string;
  flightId: number;
  passengerName: string;
  status: Booking['status'];
  bookedAt: string;
  cancelledAt: string | null;
  cancellable: boolean;
}
