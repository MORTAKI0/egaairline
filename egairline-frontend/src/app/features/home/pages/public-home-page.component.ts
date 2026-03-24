import { Component } from '@angular/core';

import { PublicNavbarComponent } from '../../../core/layout/public-navbar.component';
import { BookingCardComponent } from '../components/booking-card.component';
import { FeatureCardsComponent } from '../components/feature-cards.component';
import { FooterSectionComponent } from '../components/footer-section.component';
import { HeroSectionComponent } from '../components/hero-section.component';
import { MemoriesGalleryComponent } from '../components/memories-gallery.component';
import { TestimonialSectionComponent } from '../components/testimonial-section.component';
import { TravelerShowcaseComponent } from '../components/traveler-showcase.component';

@Component({
  selector: 'app-public-home-page',
  imports: [
    PublicNavbarComponent,
    HeroSectionComponent,
    BookingCardComponent,
    FeatureCardsComponent,
    TravelerShowcaseComponent,
    TestimonialSectionComponent,
    MemoriesGalleryComponent,
    FooterSectionComponent
  ],
  templateUrl: './public-home-page.component.html',
  styleUrl: './public-home-page.component.css'
})
export class PublicHomePageComponent {}
