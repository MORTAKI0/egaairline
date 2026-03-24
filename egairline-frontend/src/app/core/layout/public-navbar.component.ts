import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { AuthStateService } from '../auth/auth-state.service';

@Component({
  selector: 'app-public-navbar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="navbar-shell">
      <a class="brand" routerLink="/">
        <span class="brand-mark">EGA</span>
        <span class="brand-text">Airline</span>
      </a>

      <nav class="nav-links" aria-label="Primary">
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Home</a>
        <a routerLink="/flights" routerLinkActive="active">Flights</a>
        @if (isAuthenticated()) {
          <a routerLink="/app">Dashboard</a>
        } @else {
          <a routerLink="/login">Login</a>
        }
      </nav>
    </header>
  `,
  styleUrl: './public-navbar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PublicNavbarComponent {
  private readonly authState = inject(AuthStateService);

  readonly isAuthenticated = this.authState.isAuthenticated;
}
