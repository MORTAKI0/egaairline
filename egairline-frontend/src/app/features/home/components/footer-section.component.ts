import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer-section',
  imports: [RouterLink],
  template: `
    <footer class="footer">
      <div class="brand-block">
        <strong>EGA Airline</strong>
        <p>Refined public landing experience for Phase 1, with auth flows preserved separately.</p>
      </div>

      <nav aria-label="Footer">
        <a routerLink="/">Home</a>
        <a routerLink="/login">Login</a>
        <a href="#our-features">Features</a>
        <a href="mailto:contact@egairline.test">Contact</a>
      </nav>
    </footer>
  `,
  styleUrl: './footer-section.component.css'
})
export class FooterSectionComponent {}
