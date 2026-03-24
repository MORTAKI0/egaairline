import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-booking-cancel-confirmation',
  template: `
    <section class="confirmation-shell" role="alertdialog" aria-labelledby="cancel-booking-title">
      <div class="copy">
        <p class="eyebrow">Cancel booking</p>
        <h3 id="cancel-booking-title">{{ title() }}</h3>
        <span>{{ description() }}</span>
      </div>

      <div class="actions">
        <button type="button" class="secondary" [disabled]="busy()" (click)="dismiss.emit()">Keep booking</button>
        <button type="button" class="danger" [disabled]="busy()" (click)="confirm.emit()">
          {{ busy() ? 'Cancelling...' : 'Cancel booking' }}
        </button>
      </div>
    </section>
  `,
  styles: [
    `
      .confirmation-shell {
        display: grid;
        gap: 1rem;
        padding: 1rem 1.1rem;
        border: 1px solid rgba(197, 56, 45, 0.18);
        border-radius: 24px;
        background: #fff7f6;
      }

      .eyebrow {
        margin: 0;
        font-size: 0.74rem;
        font-weight: 700;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: #c5382d;
      }

      h3 {
        margin: 0.55rem 0 0.4rem;
        color: var(--ega-navy);
      }

      span {
        color: var(--ega-text-soft);
      }

      .actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.75rem;
      }

      button {
        border: 0;
        border-radius: 999px;
        padding: 0.8rem 1rem;
        font-weight: 700;
        cursor: pointer;
      }

      button:disabled {
        opacity: 0.7;
        cursor: progress;
      }

      .secondary {
        background: white;
        color: var(--ega-navy);
      }

      .danger {
        background: #c5382d;
        color: white;
      }

      @media (max-width: 640px) {
        .actions {
          flex-direction: column;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BookingCancelConfirmationComponent {
  readonly title = input('Cancel this booking?');
  readonly description = input(
    'This releases the reserved seat and updates the booking status immediately.'
  );
  readonly busy = input(false);

  readonly confirm = output<void>();
  readonly dismiss = output<void>();
}
