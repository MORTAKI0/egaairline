import {
  AbstractControl,
  FormControl,
  FormGroup,
  ValidationErrors,
  Validators
} from '@angular/forms';

import { FlightFormValue } from './flight-form-value.model';
import { Flight } from './flight.model';
import { FlightSearchParams } from './flight-search-params.model';
import { FlightStatus } from './flight-status.model';
import { SaveFlightRequest } from './save-flight-request.model';

export type FlightFormGroup = FormGroup<{
  flightNumber: FormControl<string>;
  origin: FormControl<string>;
  destination: FormControl<string>;
  departureTime: FormControl<string>;
  arrivalTime: FormControl<string>;
  price: FormControl<number | null>;
  availableSeats: FormControl<number | null>;
  status: FormControl<FlightStatus | ''>;
}>;

export const createFlightForm = (): FlightFormGroup =>
  new FormGroup(
    {
      flightNumber: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.maxLength(20)]
      }),
      origin: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.maxLength(100)]
      }),
      destination: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.maxLength(100)]
      }),
      departureTime: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required]
      }),
      arrivalTime: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required]
      }),
      price: new FormControl<number | null>(null, {
        validators: [Validators.required, Validators.min(0)]
      }),
      availableSeats: new FormControl<number | null>(null, {
        validators: [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]
      }),
      status: new FormControl<FlightStatus | ''>('', {
        nonNullable: true,
        validators: [Validators.required]
      })
    },
    {
      validators: [differentRouteValidator, validTimelineValidator]
    }
  );

export const patchFlightForm = (form: FlightFormGroup, flight: Flight): void => {
  form.reset(
    {
      flightNumber: flight.flightNumber,
      origin: flight.origin,
      destination: flight.destination,
      departureTime: toDateTimeLocalValue(flight.departureTime),
      arrivalTime: toDateTimeLocalValue(flight.arrivalTime),
      price: flight.price,
      availableSeats: flight.availableSeats,
      status: flight.status
    },
    { emitEvent: false }
  );
};

export const toSaveFlightRequest = (value: FlightFormValue): SaveFlightRequest => ({
  flightNumber: normalizeUppercaseValue(value.flightNumber),
  origin: normalizeUppercaseValue(value.origin),
  destination: normalizeUppercaseValue(value.destination),
  departureTime: toApiDateTime(value.departureTime),
  arrivalTime: toApiDateTime(value.arrivalTime),
  price: Number(value.price ?? 0),
  availableSeats: Number(value.availableSeats ?? 0),
  status: value.status as FlightStatus
});

export const normalizeFlightSearchParams = (value: FlightSearchParams): FlightSearchParams => ({
  origin: normalizeOptionalUppercaseValue(value.origin),
  destination: normalizeOptionalUppercaseValue(value.destination),
  date: normalizeOptionalValue(value.date)
});

export const toDateTimeLocalValue = (value: string): string => value.slice(0, 16);

export const parseFlightId = (value: string | null): number | null => {
  const parsedValue = Number(value);

  if (!Number.isInteger(parsedValue) || parsedValue <= 0) {
    return null;
  }

  return parsedValue;
};

const toApiDateTime = (value: string): string => {
  const normalized = value.trim();
  return normalized.length === 16 ? `${normalized}:00` : normalized;
};

const normalizeUppercaseValue = (value: string): string => value.trim().toUpperCase();

const normalizeOptionalUppercaseValue = (value: string | undefined): string | undefined => {
  const normalized = normalizeOptionalValue(value);
  return normalized ? normalized.toUpperCase() : undefined;
};

const normalizeOptionalValue = (value: string | undefined): string | undefined => {
  const normalized = value?.trim();
  return normalized ? normalized : undefined;
};

function differentRouteValidator(control: AbstractControl): ValidationErrors | null {
  const origin = control.get('origin')?.value?.trim().toUpperCase();
  const destination = control.get('destination')?.value?.trim().toUpperCase();

  if (!origin || !destination || origin !== destination) {
    return null;
  }

  return { sameRoute: true };
}

function validTimelineValidator(control: AbstractControl): ValidationErrors | null {
  const departureTime = control.get('departureTime')?.value;
  const arrivalTime = control.get('arrivalTime')?.value;

  if (!departureTime || !arrivalTime) {
    return null;
  }

  const departureDate = new Date(departureTime);
  const arrivalDate = new Date(arrivalTime);

  if (Number.isNaN(departureDate.getTime()) || Number.isNaN(arrivalDate.getTime())) {
    return null;
  }

  return departureDate < arrivalDate ? null : { invalidTimeline: true };
}
