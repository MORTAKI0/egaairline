import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { Flight } from '../models/flight.model';
import { FlightDeleteConfirmationComponent } from './flight-delete-confirmation.component';
import { FlightEmptyStateComponent } from './flight-empty-state.component';

@Component({
  selector: 'app-flight-admin-list',
  imports: [CurrencyPipe, DatePipe, FlightDeleteConfirmationComponent, FlightEmptyStateComponent],
  template: `
    <section class="admin-list-shell">
      <div class="summary-row">
        <article>
          <span>Total results</span>
          <strong>{{ flights().length }}</strong>
        </article>

        <article>
          <span>Active filters</span>
          <strong>{{ activeFilterCount() }}</strong>
        </article>

        <article>
          <span>Catalog mode</span>
          <strong>Admin management</strong>
        </article>
      </div>

      @if (loading()) {
        <section class="loading-list" aria-label="Loading admin flights">
          @for (item of [1, 2, 3]; track item) {
            <article class="loading-row"></article>
          }
        </section>
      } @else if (error()) {
        <section class="state-wrap">
          <app-flight-empty-state
            eyebrow="Load error"
            title="Admin flights are unavailable"
            [description]="error()!"
          />
          <button type="button" (click)="retry.emit()">Try again</button>
        </section>
      } @else if (!flights().length) {
        <app-flight-empty-state
          eyebrow="No matching flights"
          title="No flights match the current admin filters"
          description="Clear the filters or create a new flight to expand the catalog."
        />
      } @else {
        <section class="list-grid">
          @for (flight of flights(); track flight.id) {
            <article class="flight-row">
              <div class="primary">
                <p>{{ flight.flightNumber }}</p>
                <h3>{{ flight.origin }} to {{ flight.destination }}</h3>
                <span>{{ flight.departureTime | date: 'EEE, d MMM y • HH:mm' }}</span>
              </div>

              <div class="meta">
                <article>
                  <span>Status</span>
                  <strong>{{ flight.status }}</strong>
                </article>
                <article>
                  <span>Seats</span>
                  <strong>{{ flight.availableSeats }}</strong>
                </article>
                <article>
                  <span>Price</span>
                  <strong>{{ flight.price | currency: 'USD':'symbol':'1.2-2' }}</strong>
                </article>
              </div>

              <div class="actions">
                <button type="button" class="secondary" (click)="view.emit(flight.id)">View</button>
                <button type="button" class="secondary" (click)="edit.emit(flight.id)">Edit</button>
                <button type="button" class="danger" (click)="requestDelete.emit(flight.id)">
                  Delete
                </button>
              </div>

              @if (pendingDeleteId() === flight.id) {
                <app-flight-delete-confirmation
                  [busy]="submittingDelete()"
                  [title]="'Delete ' + flight.flightNumber + '?'"
                  description="Deleting removes this flight from the admin catalog and public search results."
                  (cancel)="cancelDelete.emit()"
                  (confirm)="confirmDelete.emit(flight.id)"
                />
              }
            </article>
          }
        </section>
      }
    </section>
  `,
  styles: [
    `
      .admin-list-shell,
      .list-grid,
      .state-wrap {
        display: grid;
        gap: 1rem;
      }

      .summary-row {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 1rem;
      }

      .summary-row article,
      .flight-row {
        border-radius: 28px;
        background: white;
        box-shadow: 0 18px 35px rgba(8, 21, 61, 0.08);
      }

      .summary-row article {
        padding: 1.15rem 1.25rem;
      }

      .summary-row span,
      .primary p,
      .primary span,
      .meta span {
        display: block;
        color: var(--ega-text-soft);
      }

      .summary-row span,
      .primary p,
      .meta span {
        font-size: 0.76rem;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }

      .summary-row strong,
      .meta strong {
        color: var(--ega-navy);
      }

      .summary-row strong {
        margin-top: 0.45rem;
        display: block;
        font-size: 1.3rem;
      }

      .flight-row {
        padding: 1.25rem;
        display: grid;
        grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr) auto;
        gap: 1rem;
        align-items: center;
      }

      .primary h3 {
        margin: 0.55rem 0;
        color: var(--ega-navy);
      }

      .primary p {
        margin: 0;
        color: var(--ega-blue);
      }

      .meta {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 0.75rem;
      }

      .meta article {
        padding: 0.9rem;
        border-radius: 20px;
        background: #f8faff;
      }

      .actions {
        display: flex;
        gap: 0.65rem;
        align-items: center;
      }

      button {
        border: 0;
        border-radius: 999px;
        padding: 0.8rem 1rem;
        font-weight: 700;
        cursor: pointer;
      }

      .secondary {
        background: #edf2ff;
        color: var(--ega-blue);
      }

      .danger {
        background: #ffe9e8;
        color: #c5382d;
      }

      .loading-list {
        display: grid;
        gap: 1rem;
      }

      .loading-row {
        min-height: 138px;
        border-radius: 28px;
        background: linear-gradient(90deg, #edf2ff 25%, #f8faff 50%, #edf2ff 75%);
        background-size: 200% 100%;
        animation: shimmer 1.4s infinite linear;
      }

      .state-wrap {
        justify-items: center;
      }

      .state-wrap button {
        background: var(--ega-blue);
        color: white;
      }

      @keyframes shimmer {
        from {
          background-position: 200% 0;
        }

        to {
          background-position: -200% 0;
        }
      }

      @media (max-width: 980px) {
        .summary-row,
        .flight-row,
        .meta {
          grid-template-columns: 1fr;
        }

        .actions {
          flex-wrap: wrap;
        }
      }

      @media (max-width: 640px) {
        .actions button {
          width: 100%;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FlightAdminListComponent {
  readonly flights = input.required<Flight[]>();
  readonly loading = input(false);
  readonly error = input<string | null>(null);
  readonly activeFilterCount = input(0);
  readonly pendingDeleteId = input<number | null>(null);
  readonly submittingDelete = input(false);

  readonly retry = output<void>();
  readonly view = output<number>();
  readonly edit = output<number>();
  readonly requestDelete = output<number>();
  readonly confirmDelete = output<number>();
  readonly cancelDelete = output<void>();
}
