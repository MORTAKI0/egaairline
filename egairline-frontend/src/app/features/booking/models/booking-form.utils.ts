import { FormControl, FormGroup, Validators } from '@angular/forms';

import { Booking } from './booking.model';
import { BookingListItem } from './booking-list-item.model';
import { CreateBookingRequest } from './create-booking-request.model';

export type BookingFormGroup = FormGroup<{
  passengerFirstName: FormControl<string>;
  passengerLastName: FormControl<string>;
}>;

export const createBookingForm = (): BookingFormGroup =>
  new FormGroup({
    passengerFirstName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)]
    }),
    passengerLastName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)]
    })
  });

export const toCreateBookingRequest = (
  flightId: number,
  value: BookingFormGroup['getRawValue'] extends () => infer T ? T : never
): CreateBookingRequest => ({
  flightId,
  passengerFirstName: normalizeName(value.passengerFirstName),
  passengerLastName: normalizeName(value.passengerLastName)
});

export const toBookingListItem = (booking: Booking): BookingListItem => ({
  id: booking.id,
  bookingReference: booking.bookingReference,
  flightId: booking.flightId,
  passengerName: `${booking.passengerFirstName} ${booking.passengerLastName}`,
  status: booking.status,
  bookedAt: booking.bookedAt,
  cancelledAt: booking.cancelledAt,
  cancellable: booking.status === 'CONFIRMED'
});

export const parseBookingId = (value: string | null): number | null => {
  const parsedValue = Number(value);

  if (!Number.isInteger(parsedValue) || parsedValue <= 0) {
    return null;
  }

  return parsedValue;
};

const normalizeName = (value: string): string => value.trim().replace(/\s+/g, ' ');
