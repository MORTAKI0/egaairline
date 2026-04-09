import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { FlightAdminListComponent } from '../components/flight-admin-list.component';
import { FlightSearchFormComponent } from '../components/flight-search-form.component';
import { normalizeFlightSearchParams } from '../models/flight-form.utils';
import { FlightSearchParams } from '../models/flight-search-params.model';
import { FlightFormStore } from '../state/flight-form.store';
import { FlightListStore } from '../state/flight-list.store';

@Component({
  selector: 'app-admin-flight-management-page',
  imports: [RouterLink, FlightAdminListComponent, FlightSearchFormComponent],
  providers: [FlightListStore, FlightFormStore],
  template: `
    <section class="admin-page">
      <div class="page-header">
        <div>
          <p class="eyebrow">Admin flights</p>
          <h1>Manage the phase-one flight catalog</h1>
          <span>Create new flights, update schedules, and remove outdated entries.</span>
        </div>

        <a routerLink="/app/admin/flights/new">Create flight</a>
      </div>

      @if (banner()) {
        <p class="banner">{{ banner() }}</p>
      }

      <app-flight-search-form
        [currentFilters]="filters()"
        submitLabel="Filter flights"
        (search)="applySearch($event)"
        (clear)="resetSearch()"
      />

      <app-flight-admin-list
        [flights]="store.flights()"
        [loading]="store.loading()"
        [error]="store.error()"
        [activeFilterCount]="activeFilterCount()"
        [pendingDeleteId]="pendingDeleteId()"
        [submittingDelete]="mutationStore.submitting()"
        (retry)="reload()"
        (view)="openDetails($event)"
        (edit)="editFlight($event)"
        (requestDelete)="requestDelete($event)"
        (cancelDelete)="pendingDeleteId.set(null)"
        (confirmDelete)="confirmDelete($event)"
      />
    </section>
  `,
  styles: [
    `
      .admin-page {
        display: grid;
        gap: 1.25rem;
      }

      .page-header {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        align-items: end;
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
        margin: 0.75rem 0 0.5rem;
        color: var(--ega-navy);
      }

      span {
        color: var(--ega-text-soft);
      }

      a,
      .banner {
        border-radius: 999px;
      }

      a {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 48px;
        padding: 0.85rem 1.2rem;
        background: var(--ega-blue);
        color: white;
        font-weight: 700;
      }

      .banner {
        margin: 0;
        padding: 0.95rem 1rem;
        background: #eaf6ea;
        color: #24613d;
      }

      @media (max-width: 720px) {
        .page-header {
          align-items: stretch;
          flex-direction: column;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminFlightManagementPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly store = inject(FlightListStore);
  readonly mutationStore = inject(FlightFormStore);
  readonly filters = signal<FlightSearchParams>({});
  readonly pendingDeleteId = signal<number | null>(null);
  readonly banner = signal<string | null>(
    (history.state?.['message'] as string | undefined) ?? null
  );
  readonly activeFilterCount = computed(
    () => Object.values(this.filters()).filter((value) => Boolean(value)).length
  );

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((queryParams) => {
      const filters = normalizeFlightSearchParams({
        origin: queryParams.get('origin') ?? undefined,
        destination: queryParams.get('destination') ?? undefined,
        date: queryParams.get('date') ?? undefined
      });

      this.filters.set(filters);
      this.pendingDeleteId.set(null);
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

  editFlight(id: number): void {
    void this.router.navigate(['/app/admin/flights', id, 'edit']);
  }

  requestDelete(id: number): void {
    this.pendingDeleteId.set(id);
  }

  async confirmDelete(id: number): Promise<void> {
    const deleted = await this.mutationStore.delete(id);

    if (deleted) {
      this.banner.set('Flight deleted successfully.');
      this.pendingDeleteId.set(null);
      void this.store.load(this.filters());
    } else {
      this.banner.set(this.mutationStore.error() ?? 'Unable to delete this flight right now.');
    }
  }
}
