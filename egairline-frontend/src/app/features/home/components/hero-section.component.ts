import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-hero-section',
  imports: [RouterLink],
  template: `
    <section class="hero">
      <div class="watermark" aria-hidden="true">AVIATION</div>

      <div class="hero-copy">
        <p class="eyebrow">Premium air travel</p>
        <h1>Enjoy Your Luxury Trip With Us</h1>
        <p class="summary">
          Discover elegant booking, smoother travel planning, and a public airline experience
          shaped around premium journeys.
        </p>

        <div class="actions">
          <a class="primary" routerLink="/login">Login</a>
          <a class="secondary" href="#our-features">Explore more</a>
        </div>
      </div>

      <div class="hero-visual" aria-hidden="true">
        <div class="plane-orbit orbit-large"></div>
        <div class="plane-orbit orbit-small"></div>
        <div class="plane-shadow"></div>
        <div class="plane">
          <span class="wing wing-left"></span>
          <span class="wing wing-right"></span>
          <span class="tail"></span>
          <span class="engine engine-left"></span>
          <span class="engine engine-right"></span>
        </div>
        <div class="city-pill city-left">Casablanca</div>
        <div class="city-pill city-right">Paris</div>
      </div>
    </section>
  `,
  styleUrl: './hero-section.component.css'
})
export class HeroSectionComponent {}
