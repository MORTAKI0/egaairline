import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-flight-empty-state',
  template: `
    <section class="empty-state">
      <p>{{ eyebrow() }}</p>
      <h2>{{ title() }}</h2>
      <span>{{ description() }}</span>
    </section>
  `,
  styles: [
    `
      .empty-state {
        padding: 2rem;
        border-radius: 28px;
        background: white;
        text-align: center;
        box-shadow: 0 18px 35px rgba(8, 21, 61, 0.08);
      }

      p {
        margin: 0;
        font-size: 0.74rem;
        font-weight: 700;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: var(--ega-blue);
      }

      h2 {
        margin: 0.85rem 0 0.55rem;
        color: var(--ega-navy);
      }

      span {
        color: var(--ega-text-soft);
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FlightEmptyStateComponent {
  readonly eyebrow = input('No flights');
  readonly title = input.required<string>();
  readonly description = input.required<string>();
}
