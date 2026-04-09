import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { AppNavbarComponent } from './app-navbar.component';

@Component({
  selector: 'app-app-shell',
  imports: [AppNavbarComponent, RouterOutlet],
  template: `
    <section class="app-shell">
      <app-app-navbar />

      <main class="app-content">
        <router-outlet />
      </main>
    </section>
  `,
  styles: [
    `
      .app-shell {
        min-height: 100vh;
        background:
          radial-gradient(circle at top left, rgba(45, 103, 255, 0.08), transparent 24%),
          linear-gradient(180deg, #f8faff 0%, #eef3ff 100%);
      }

      .app-content {
        width: min(1120px, calc(100% - 2rem));
        margin: 0 auto;
        padding: 2rem 0 4rem;
      }

      @media (max-width: 640px) {
        .app-content {
          width: min(100% - 1.5rem, 1120px);
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppShellComponent {}
