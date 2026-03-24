import { Component } from '@angular/core';

@Component({
  selector: 'app-testimonial-section',
  template: `
    <section class="testimonial-section">
      <div class="section-heading">
        <p class="eyebrow">Testimonials</p>
        <h2>Our Customer Feedback</h2>
      </div>

      <div class="testimonial-layout">
        <article class="testimonial-card">
          <div class="rating">★★★★★</div>
          <p class="quote">
            “The new EGA Airline experience feels premium, calm, and much easier to trust than a
            typical prototype booking page.”
          </p>
          <div class="author">
            <strong>Layla Moreno</strong>
            <span>Frequent traveler</span>
          </div>
        </article>

        <div class="controls" aria-label="Feedback controls">
          <button type="button" aria-label="Previous feedback">←</button>
          <button type="button" aria-label="Next feedback">→</button>
        </div>
      </div>
    </section>
  `,
  styleUrl: './testimonial-section.component.css'
})
export class TestimonialSectionComponent {}
