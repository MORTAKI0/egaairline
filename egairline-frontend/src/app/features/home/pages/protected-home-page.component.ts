import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthStateService } from '../../../core/auth/auth-state.service';

@Component({
  selector: 'app-protected-home-page',
  imports: [RouterLink],
  templateUrl: './protected-home-page.component.html',
  styleUrl: './protected-home-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProtectedHomePageComponent {
  private readonly authState = inject(AuthStateService);

  readonly currentUser = this.authState.currentUser;
  readonly cards = computed(() => {
    const baseCards = [
      {
        title: 'Search Flights',
        description: 'Browse the live phase-one flight catalog and drill into flight details.',
        link: '/flights',
        cta: 'Browse flights'
      },
      {
        title: 'My Bookings',
        description: 'Review confirmed reservations, inspect booking details, and cancel eligible trips.',
        link: '/app/bookings',
        cta: 'Open my bookings'
      },
      {
        title: 'Passenger Profile',
        description: 'Profile, traveler details, and saved preferences are planned for later phases.',
        link: null,
        cta: 'Planned next'
      }
    ];

    if (this.authState.isAdmin()) {
      return [
        {
          title: 'Manage Bookings',
          description: 'Inspect every reservation and cancel confirmed bookings from the admin workspace.',
          link: '/app/admin/bookings',
          cta: 'Open admin bookings'
        },
        {
          title: 'Manage Flights',
          description: 'Create, update, and retire catalog flights from the admin workspace.',
          link: '/app/admin/flights',
          cta: 'Open admin flights'
        },
        ...baseCards
      ];
    }

    return baseCards;
  });
}
