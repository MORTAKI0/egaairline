import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

import { PublicNavbarComponent } from '../../../core/layout/public-navbar.component';
import { FlightResultsComponent } from '../components/flight-results.component';
import { FlightSearchFormComponent } from '../components/flight-search-form.component';
import { normalizeFlightSearchParams } from '../models/flight-form.utils';
import { FlightSearchParams } from '../models/flight-search-params.model';
import { FlightListStore } from '../state/flight-list.store';

@Component({
  selector: 'app-flight-catalog-page',
  imports: [PublicNavbarComponent, FlightResultsComponent, FlightSearchFormComponent],
  providers: [FlightListStore],
  template: `
    <section class="catalog-page">
      <div class="hero-shell">
        <app-public-navbar />

        <section class="hero-copy">
          <p>Flight catalog</p>
          <h1>Browse and search the EGAairline network</h1>
          <span>
            Public travelers can explore scheduled flights now, while admin users can manage the
            catalog from the protected app.
          </span>
        </section>
      </div>

      <section class="catalog-content">
        <app-flight-search-form
          [currentFilters]="filters()"
          submitLabel="Search flights"
          (search)="applySearch($event)"
          (clear)="resetSearch()"
        />

        <app-flight-results
          [flights]="store.flights()"
          [loading]="store.loading()"
          [error]="store.error()"
          emptyTitle="No flights match this search"
          emptyDescription="Adjust the route or date and try again."
          (retry)="reload()"
          (view)="openDetails($event)"
        />
      </section>
    </section>
  `,
  styles: [
    `
      .catalog-page {
        min-height: 100vh;
        background: white;
      }

      .hero-shell {
        padding-bottom: 5rem;
        background: var(--ega-navy);
      }

      .hero-copy,
      .catalog-content {
        width: min(1160px, calc(100% - 2rem));
        margin: 0 auto;
      }

      .hero-copy {
        padding: 4rem 0 0;
        color: white;
      }

      .hero-copy p {
        margin: 0;
        font-size: 0.74rem;
        font-weight: 700;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: var(--ega-sky);
      }

      .hero-copy h1 {
        margin: 1rem 0 0.8rem;
        font-size: clamp(2rem, 5vw, 3.5rem);
      }

      .hero-copy span {
        display: block;
        max-width: 42rem;
        color: rgba(255, 255, 255, 0.78);
      }

      .catalog-content {
        margin-top: -3rem;
        padding-bottom: 3rem;
        display: grid;
        gap: 1.25rem;
      }

      @media (max-width: 640px) {
        .hero-copy,
        .catalog-content {
          width: min(100% - 1.5rem, 1160px);
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FlightCatalogPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly store = inject(FlightListStore);
  readonly filters = signal<FlightSearchParams>({});

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((queryParams) => {
      const filters = normalizeFlightSearchParams({
        origin: queryParams.get('origin') ?? undefined,
        destination: queryParams.get('destination') ?? undefined,
        date: queryParams.get('date') ?? undefined
      });

      this.filters.set(filters);
      void this.store.load(filters);
    });
  }

  applySearch(filters: FlightSearchParams): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: filters,
      queryParamsHandling: ''
    });
  }

  resetSearch(): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {}
    });
  }

  reload(): void {
    void this.store.load(this.filters());
  }

  openDetails(id: number): void {
    void this.router.navigate(['/flights', id], {
      queryParams: this.route.snapshot.queryParams
    });
  }
}
