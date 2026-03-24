import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { Flight } from '../models/flight.model';
import { FlightCardComponent } from './flight-card.component';
import { FlightEmptyStateComponent } from './flight-empty-state.component';

@Component({
  selector: 'app-flight-results',
  imports: [FlightCardComponent, FlightEmptyStateComponent],
  template: `
    @if (loading()) {
      <section class="skeleton-grid" aria-label="Loading flights">
        @for (item of [1, 2, 3]; track item) {
          <article class="skeleton-card"></article>
        }
      </section>
    } @else if (error()) {
      <div class="result-state">
        <app-flight-empty-state
          eyebrow="Load error"
          title="Flights could not be loaded"
          [description]="error()!"
        />
        <button type="button" (click)="retry.emit()">Try again</button>
      </div>
    } @else if (!flights().length) {
      <app-flight-empty-state [title]="emptyTitle()" [description]="emptyDescription()" />
    } @else {
      <section class="results-grid">
        @for (flight of flights(); track flight.id) {
          <app-flight-card
            [flight]="flight"
            [allowAdminActions]="allowAdminActions()"
            (view)="view.emit($event)"
            (edit)="edit.emit($event)"
            (remove)="remove.emit($event)"
          />
        }
      </section>
    }
  `,
  styles: [
    `
      .results-grid,
      .skeleton-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1rem;
      }

      .skeleton-card {
        min-height: 280px;
        border-radius: 28px;
        background: linear-gradient(90deg, #edf2ff 25%, #f8faff 50%, #edf2ff 75%);
        background-size: 200% 100%;
        animation: shimmer 1.4s infinite linear;
      }

      .result-state {
        display: grid;
        gap: 1rem;
        justify-items: center;
      }

      button {
        border: 0;
        border-radius: 999px;
        padding: 0.85rem 1.2rem;
        background: var(--ega-blue);
        color: white;
        font-weight: 700;
        cursor: pointer;
      }

      @keyframes shimmer {
        from {
          background-position: 200% 0;
        }

        to {
          background-position: -200% 0;
        }
      }

      @media (max-width: 900px) {
        .results-grid,
        .skeleton-grid {
          grid-template-columns: 1fr;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FlightResultsComponent {
  readonly flights = input.required<Flight[]>();
  readonly loading = input(false);
  readonly error = input<string | null>(null);
  readonly allowAdminActions = input(false);
  readonly emptyTitle = input('No flights found');
  readonly emptyDescription = input(
    'Try adjusting the route or date filters to discover more flights.'
  );

  readonly retry = output<void>();
  readonly view = output<number>();
  readonly edit = output<number>();
  readonly remove = output<number>();
}
