export type BookingStatus = 'CONFIRMED' | 'CANCELLED';

export const BOOKING_STATUS_OPTIONS: readonly BookingStatus[] = ['CONFIRMED', 'CANCELLED'] as const;
