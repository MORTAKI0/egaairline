import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-flight-delete-confirmation',
  template: `
    <section class="confirmation-shell" role="alertdialog" aria-live="polite" aria-labelledby="delete-title">
      <div class="copy">
        <p class="eyebrow">Delete flight</p>
        <h3 id="delete-title">{{ title() }}</h3>
        <span>{{ description() }}</span>
      </div>

      <div class="actions">
        <button type="button" class="secondary" [disabled]="busy()" (click)="cancel.emit()">
          Cancel
        </button>
        <button type="button" class="danger" [disabled]="busy()" (click)="confirm.emit()">
          {{ busy() ? 'Deleting...' : 'Delete flight' }}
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
export class FlightDeleteConfirmationComponent {
  readonly title = input('Remove this flight from the catalog?');
  readonly description = input(
    'This action is immediate and should only be used for flights that should no longer appear in phase-one search results.'
  );
  readonly busy = input(false);

  readonly confirm = output<void>();
  readonly cancel = output<void>();
}
