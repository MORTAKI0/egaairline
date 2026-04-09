import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-auth-footer-links',
  imports: [RouterLink],
  template: `
    <footer class="auth-footer" aria-label="Helpful links">
      <nav class="auth-footer-links">
        <a routerLink="/">Home</a>
        <a routerLink="/flights">Browse flights</a>
        <span>Support</span>
        <span>Privacy</span>
      </nav>
    </footer>
  `,
  styles: [
    `
      .auth-footer {
        display: flex;
        justify-content: flex-end;
        padding-top: 1rem;
        color: #7d8796;
      }

      .auth-footer-links {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: 0.9rem 1.1rem;
      }

      .auth-footer-links a,
      .auth-footer-links span {
        color: inherit;
        font-size: 0.8rem;
        font-weight: 600;
        letter-spacing: 0.01em;
      }

      .auth-footer-links a:hover {
        color: #394963;
      }

      @media (max-width: 1080px) {
        .auth-footer {
          justify-content: center;
        }

        .auth-footer-links {
          justify-content: center;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AuthFooterLinksComponent {}
