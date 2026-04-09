import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

interface FeatureItem {
  icon: string;
  title: string;
  description: string;
}

@Component({
  selector: 'app-feature-cards',
  imports: [CommonModule],
  template: `
    <section class="features-section" id="our-features">
      <div class="section-heading">
        <p class="eyebrow">Premium service</p>
        <h2>Our Features</h2>
      </div>

      <div class="feature-grid">
        <article *ngFor="let feature of features">
          <div class="icon-wrap">{{ feature.icon }}</div>
          <h3>{{ feature.title }}</h3>
          <p>{{ feature.description }}</p>
          <button type="button" aria-label="Open feature preview">↗</button>
        </article>
      </div>
    </section>
  `,
  styleUrl: './feature-cards.component.css'
})
export class FeatureCardsComponent {
  readonly features: FeatureItem[] = [
    {
      icon: '🧭',
      title: 'Best Guide',
      description: 'Curated journeys and a cleaner path through every travel decision.'
    },
    {
      icon: '🏷',
      title: 'More Discount',
      description: 'Flexible fares and premium offers presented with far less friction.'
    },
    {
      icon: '🔒',
      title: 'Private',
      description: 'A dedicated protected app area keeps the authenticated experience distinct.'
    },
    {
      icon: '🎧',
      title: 'Online Support',
      description: 'Clear support touchpoints and guided flows built into the product foundation.'
    }
  ];
}
