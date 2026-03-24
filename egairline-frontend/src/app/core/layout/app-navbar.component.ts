import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { AuthStateService } from '../auth/auth-state.service';

@Component({
  selector: 'app-app-navbar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="app-navbar">
      <a class="brand" routerLink="/app">EGA Airline</a>

      <div class="actions">
        <a class="app-link" routerLink="/app" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Home</a>
        <a class="app-link" routerLink="/flights" routerLinkActive="active">Flights</a>
        <a class="app-link" routerLink="/app/bookings" routerLinkActive="active">My Bookings</a>
        @if (isAdmin()) {
          <a class="app-link" routerLink="/app/admin/bookings" routerLinkActive="active">Admin Bookings</a>
          <a class="app-link" routerLink="/app/admin/flights" routerLinkActive="active">Admin Flights</a>
        }
        <button type="button" (click)="logout()">Logout</button>
      </div>
    </header>
  `,
  styleUrl: './app-navbar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppNavbarComponent {
  private readonly authState = inject(AuthStateService);
  readonly isAdmin = this.authState.isAdmin;

  logout(): void {
    void this.authState.logout();
  }
}
