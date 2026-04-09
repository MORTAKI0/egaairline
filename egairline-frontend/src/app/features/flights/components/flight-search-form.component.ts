import { ChangeDetectionStrategy, Component, effect, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';

import { normalizeFlightSearchParams } from '../models/flight-form.utils';
import { FlightSearchParams } from '../models/flight-search-params.model';

@Component({
  selector: 'app-flight-search-form',
  imports: [ReactiveFormsModule],
  template: `
    <form class="search-form" [formGroup]="searchForm" (ngSubmit)="submit()">
      <label>
        <span>Origin</span>
        <input type="text" formControlName="origin" placeholder="CASABLANCA" />
      </label>

      <label>
        <span>Destination</span>
        <input type="text" formControlName="destination" placeholder="PARIS" />
      </label>

      <label>
        <span>Date</span>
        <input type="date" formControlName="date" />
      </label>

      <div class="actions">
        <button type="submit">{{ submitLabel() }}</button>
        <button type="button" class="secondary" (click)="reset()">Reset</button>
      </div>
    </form>
  `,
  styles: [
    `
      .search-form {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr)) auto;
        gap: 0.9rem;
        padding: 1.1rem;
        border-radius: 28px;
        background: white;
        box-shadow: 0 18px 35px rgba(8, 21, 61, 0.08);
      }

      label {
        display: grid;
        gap: 0.45rem;
      }

      span {
        font-size: 0.78rem;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--ega-text-soft);
      }

      input {
        width: 100%;
        min-height: 50px;
        padding: 0.85rem 1rem;
        border: 1px solid var(--ega-border);
        border-radius: 18px;
        background: #f8faff;
        color: var(--ega-text);
      }

      .actions {
        display: flex;
        align-items: end;
        gap: 0.7rem;
      }

      button {
        border: 0;
        border-radius: 999px;
        padding: 0.9rem 1.2rem;
        font-weight: 700;
        cursor: pointer;
      }

      button[type='submit'] {
        background: var(--ega-blue);
        color: white;
      }

      .secondary {
        background: #edf2ff;
        color: var(--ega-blue);
      }

      @media (max-width: 960px) {
        .search-form {
          grid-template-columns: 1fr;
        }

        .actions {
          align-items: stretch;
          flex-direction: column;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FlightSearchFormComponent {
  private readonly formBuilder = inject(FormBuilder);

  readonly currentFilters = input<FlightSearchParams>({});
  readonly submitLabel = input('Search flights');

  readonly search = output<FlightSearchParams>();
  readonly clear = output<void>();

  readonly searchForm = this.formBuilder.nonNullable.group({
    origin: '',
    destination: '',
    date: ''
  });

  constructor() {
    effect(() => {
      const filters = this.currentFilters();

      this.searchForm.patchValue(
        {
          origin: filters.origin ?? '',
          destination: filters.destination ?? '',
          date: filters.date ?? ''
        },
        { emitEvent: false }
      );
    });
  }

  submit(): void {
    this.search.emit(normalizeFlightSearchParams(this.searchForm.getRawValue()));
  }

  reset(): void {
    this.searchForm.reset(
      {
        origin: '',
        destination: '',
        date: ''
      },
      { emitEvent: false }
    );
    this.clear.emit();
  }
}
