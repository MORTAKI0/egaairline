import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { Flight } from '../models/flight.model';

@Component({
  selector: 'app-flight-card',
  imports: [CurrencyPipe, DatePipe],
  template: `
    <article class="flight-card">
      <div class="card-top">
        <div>
          <p class="eyebrow">{{ flight().status }}</p>
          <h3>{{ flight().origin }} to {{ flight().destination }}</h3>
        </div>

        <span class="badge">{{ flight().flightNumber }}</span>
      </div>

      <div class="time-grid">
        <div>
          <span>Departure</span>
          <strong>{{ flight().departureTime | date: 'EEE, d MMM y • HH:mm' }}</strong>
        </div>

        <div>
          <span>Arrival</span>
          <strong>{{ flight().arrivalTime | date: 'EEE, d MMM y • HH:mm' }}</strong>
        </div>
      </div>

      <div class="meta-grid">
        <div>
          <span>Seats</span>
          <strong>{{ flight().availableSeats }}</strong>
        </div>

        <div>
          <span>Price</span>
          <strong>{{ flight().price | currency: 'USD':'symbol':'1.2-2' }}</strong>
        </div>
      </div>

      <div class="actions">
        <button type="button" class="secondary" (click)="view.emit(flight().id)">View details</button>

        @if (allowAdminActions()) {
          <button type="button" class="secondary" (click)="edit.emit(flight().id)">Edit</button>
          <button type="button" class="danger" (click)="remove.emit(flight().id)">Delete</button>
        }
      </div>
    </article>
  `,
  styles: [
    `
      .flight-card {
        display: grid;
        gap: 1rem;
        padding: 1.4rem;
        border-radius: 28px;
        background: white;
        box-shadow: 0 18px 35px rgba(8, 21, 61, 0.08);
      }

      .card-top {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        align-items: center;
      }

      .eyebrow,
      span {
        color: var(--ega-text-soft);
      }

      .eyebrow {
        margin: 0;
        font-size: 0.74rem;
        font-weight: 700;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: var(--ega-blue);
      }

      h3 {
        margin: 0.65rem 0 0;
        color: var(--ega-navy);
      }

      .badge {
        padding: 0.55rem 0.85rem;
        border-radius: 999px;
        background: #edf2ff;
        color: var(--ega-blue);
        font-weight: 700;
      }

      .time-grid,
      .meta-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 0.9rem;
      }

      .time-grid div,
      .meta-grid div {
        padding: 1rem;
        border-radius: 20px;
        background: #f8faff;
      }

      .time-grid span,
      .meta-grid span {
        display: block;
        margin-bottom: 0.45rem;
        font-size: 0.78rem;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }

      strong {
        color: var(--ega-navy);
      }

      .actions {
        display: flex;
        justify-content: space-between;
        gap: 0.75rem;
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

      @media (max-width: 720px) {
        .card-top,
        .actions {
          align-items: stretch;
          flex-direction: column;
        }

        .time-grid,
        .meta-grid {
          grid-template-columns: 1fr;
        }

        .actions button {
          width: 100%;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FlightCardComponent {
  readonly flight = input.required<Flight>();
  readonly allowAdminActions = input(false);

  readonly view = output<number>();
  readonly edit = output<number>();
  readonly remove = output<number>();
}
