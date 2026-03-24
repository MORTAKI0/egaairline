import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { BookingStatus } from '../models/booking-status.model';

@Component({
  selector: 'app-booking-status-badge',
  template: `<span class="status-badge" [class.cancelled]="status() === 'CANCELLED'">{{ label() }}</span>`,
  styles: [
    `
      .status-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0.45rem 0.75rem;
        border-radius: 999px;
        background: #eaf4ff;
        color: var(--ega-blue);
        font-size: 0.78rem;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }

      .status-badge.cancelled {
        background: #fff0ef;
        color: #c5382d;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BookingStatusBadgeComponent {
  readonly status = input.required<BookingStatus>();
  readonly label = computed(() => (this.status() === 'CONFIRMED' ? 'Confirmed' : 'Cancelled'));
}
