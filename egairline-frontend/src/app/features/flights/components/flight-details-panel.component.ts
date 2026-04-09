import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { Flight } from '../models/flight.model';

@Component({
  selector: 'app-flight-details-panel',
  imports: [CurrencyPipe, DatePipe],
  template: `
    <article class="details-panel">
      <div class="hero">
        <div>
          <p class="eyebrow">{{ flight().status }}</p>
          <h1>{{ flight().origin }} to {{ flight().destination }}</h1>
          <span class="flight-number">{{ flight().flightNumber }}</span>
        </div>

        @if (canEdit()) {
          <button type="button" (click)="edit.emit(flight().id)">Edit flight</button>
        }
      </div>

      <section class="detail-grid">
        <article>
          <span>Departure</span>
          <strong>{{ flight().departureTime | date: 'EEEE, d MMMM y • HH:mm' }}</strong>
        </article>

        <article>
          <span>Arrival</span>
          <strong>{{ flight().arrivalTime | date: 'EEEE, d MMMM y • HH:mm' }}</strong>
        </article>

        <article>
          <span>Price</span>
          <strong>{{ flight().price | currency: 'USD':'symbol':'1.2-2' }}</strong>
        </article>

        <article>
          <span>Available seats</span>
          <strong>{{ flight().availableSeats }}</strong>
        </article>
      </section>
    </article>
  `,
  styles: [
    `
      .details-panel {
        display: grid;
        gap: 1.4rem;
        padding: 1.8rem;
        border-radius: 34px;
        background: white;
        box-shadow: var(--ega-shadow);
      }

      .hero {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        align-items: start;
      }

      .eyebrow {
        margin: 0;
        font-size: 0.74rem;
        font-weight: 700;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: var(--ega-blue);
      }

      h1 {
        margin: 0.7rem 0 0.5rem;
        color: var(--ega-navy);
      }

      .flight-number {
        display: inline-flex;
        padding: 0.55rem 0.8rem;
        border-radius: 999px;
        background: #edf2ff;
        color: var(--ega-blue);
        font-weight: 700;
      }

      .detail-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1rem;
      }

      article {
        padding: 1.1rem;
        border-radius: 22px;
        background: #f8faff;
      }

      span {
        display: block;
        margin-bottom: 0.45rem;
        font-size: 0.78rem;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--ega-text-soft);
      }

      strong {
        color: var(--ega-navy);
      }

      button {
        border: 0;
        border-radius: 999px;
        padding: 0.9rem 1.2rem;
        background: var(--ega-blue);
        color: white;
        font-weight: 700;
        cursor: pointer;
      }

      @media (max-width: 720px) {
        .hero {
          flex-direction: column;
        }

        .detail-grid {
          grid-template-columns: 1fr;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FlightDetailsPanelComponent {
  readonly flight = input.required<Flight>();
  readonly canEdit = input(false);

  readonly edit = output<number>();
}
