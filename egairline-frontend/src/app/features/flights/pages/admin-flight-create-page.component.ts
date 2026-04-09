import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { FlightFormComponent } from '../components/flight-form.component';
import { createFlightForm, toSaveFlightRequest } from '../models/flight-form.utils';
import { FlightFormStore } from '../state/flight-form.store';

@Component({
  selector: 'app-admin-flight-create-page',
  imports: [FlightFormComponent],
  providers: [FlightFormStore],
  template: `
    <app-flight-form
      [form]="flightForm"
      eyebrow="Admin flights"
      title="Create a new flight"
      description="Add a new route entry to the catalog using the frozen phase-one backend contract."
      submitLabel="Create flight"
      secondaryActionLabel="Cancel"
      [submitting]="store.submitting()"
      [errorMessage]="store.error()"
      (submitForm)="submit()"
      (secondaryAction)="cancel()"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminFlightCreatePageComponent {
  private readonly router = inject(Router);

  readonly store = inject(FlightFormStore);
  readonly flightForm = createFlightForm();

  constructor() {
    this.store.reset();
  }

  async submit(): Promise<void> {
    if (this.flightForm.invalid) {
      this.flightForm.markAllAsTouched();
      return;
    }

    const createdFlight = await this.store.create(toSaveFlightRequest(this.flightForm.getRawValue()));

    if (createdFlight) {
      await this.router.navigate(['/app/admin/flights'], {
        state: { message: `Flight ${createdFlight.flightNumber} created successfully.` }
      });
    }
  }

  cancel(): void {
    void this.router.navigate(['/app/admin/flights']);
  }
}
