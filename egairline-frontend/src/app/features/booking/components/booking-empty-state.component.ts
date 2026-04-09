import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-booking-empty-state',
  template: `
    <article class="empty-state">
      <p class="eyebrow">{{ eyebrow() }}</p>
      <h2>{{ title() }}</h2>
      <p>{{ description() }}</p>
    </article>
  `,
  styles: [
    `
      .empty-state {
        display: grid;
        gap: 0.6rem;
        padding: 2rem;
        border-radius: 30px;
        background: white;
        box-shadow: var(--ega-shadow);
        text-align: center;
      }

      .eyebrow {
        margin: 0;
        font-size: 0.74rem;
        font-weight: 700;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: var(--ega-blue);
      }

      h2 {
        margin: 0;
        color: var(--ega-navy);
      }

      p:last-child {
        margin: 0;
        color: var(--ega-text-soft);
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BookingEmptyStateComponent {
  readonly eyebrow = input('Bookings');
  readonly title = input.required<string>();
  readonly description = input.required<string>();
}
