import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { FlightEmptyStateComponent } from '../components/flight-empty-state.component';
import { FlightFormComponent } from '../components/flight-form.component';
import { FlightDeleteConfirmationComponent } from '../components/flight-delete-confirmation.component';
import {
  createFlightForm,
  parseFlightId,
  patchFlightForm,
  toSaveFlightRequest
} from '../models/flight-form.utils';
import { FlightFormStore } from '../state/flight-form.store';

@Component({
  selector: 'app-admin-flight-edit-page',
  imports: [RouterLink, FlightEmptyStateComponent, FlightFormComponent, FlightDeleteConfirmationComponent],
  providers: [FlightFormStore],
  template: `
    <section class="edit-page">
      <a class="back-link" routerLink="/app/admin/flights">Back to admin flights</a>

      @if (store.loading()) {
        <article class="loading-card"></article>
      } @else if (store.notFound()) {
        <app-flight-empty-state
          eyebrow="Not found"
          title="Flight not found"
          description="The selected flight no longer exists in the catalog."
        />
      } @else if (store.flight()) {
        @if (showDeleteConfirmation()) {
          <app-flight-delete-confirmation
            [busy]="store.submitting()"
            [title]="'Delete ' + store.flight()!.flightNumber + '?'"
            description="Deleting removes this flight from the admin catalog and public search results."
            (cancel)="showDeleteConfirmation.set(false)"
            (confirm)="confirmDelete()"
          />
        }

        <app-flight-form
          [form]="flightForm"
          eyebrow="Admin flights"
          title="Edit flight"
          description="Update route, schedule, price, seats, or status and keep the frontend contract aligned with the backend."
          submitLabel="Save changes"
          [submitting]="store.submitting()"
          [errorMessage]="store.error()"
          [showDelete]="true"
          (submitForm)="submit()"
          (deleteFlight)="showDeleteConfirmation.set(true)"
        />
      } @else {
        <article class="loading-card"></article>
      }
    </section>
  `,
  styles: [
    `
      .edit-page {
        display: grid;
        gap: 1rem;
      }

      .back-link {
        justify-self: start;
        padding: 0.8rem 1.1rem;
        border-radius: 999px;
        background: #edf2ff;
        color: var(--ega-blue);
        font-weight: 700;
      }

      .loading-card {
        min-height: 320px;
        border-radius: 34px;
        background: linear-gradient(90deg, #edf2ff 25%, #f8faff 50%, #edf2ff 75%);
        background-size: 200% 100%;
        animation: shimmer 1.4s infinite linear;
      }

      @keyframes shimmer {
        from {
          background-position: 200% 0;
        }

        to {
          background-position: -200% 0;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminFlightEditPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly store = inject(FlightFormStore);
  readonly flightForm = createFlightForm();
  readonly showDeleteConfirmation = signal(false);
  readonly flightId = signal<number | null>(null);

  constructor() {
    this.store.reset();

    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = parseFlightId(params.get('id'));
      this.flightId.set(id);
      this.showDeleteConfirmation.set(false);

      if (id === null) {
        this.store.markNotFound();
        return;
      }

      void this.loadFlight(id);
    });
  }

  async submit(): Promise<void> {
    if (this.flightForm.invalid) {
      this.flightForm.markAllAsTouched();
      return;
    }

    const id = this.flightId();

    if (id === null || !this.store.flight()) {
      this.store.markNotFound();
      return;
    }

    const updatedFlight = await this.store.update(id, toSaveFlightRequest(this.flightForm.getRawValue()));

    if (updatedFlight) {
      await this.router.navigate(['/app/admin/flights'], {
        state: { message: `Flight ${updatedFlight.flightNumber} updated successfully.` }
      });
    }
  }

  async confirmDelete(): Promise<void> {
    const id = this.flightId();

    if (id === null) {
      this.store.markNotFound();
      return;
    }

    const deleted = await this.store.delete(id);

    if (deleted) {
      await this.router.navigate(['/app/admin/flights'], {
        state: { message: 'Flight deleted successfully.' }
      });
    } else {
      this.showDeleteConfirmation.set(false);
    }
  }

  private async loadFlight(id: number): Promise<void> {
    await this.store.load(id);

    const flight = this.store.flight();
    if (flight) {
      patchFlightForm(this.flightForm, flight);
    }
  }
}
