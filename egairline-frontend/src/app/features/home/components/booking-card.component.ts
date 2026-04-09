import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface BookingField {
  icon: string;
  label: string;
  value: string;
  helper: string;
}

@Component({
  selector: 'app-booking-card',
  imports: [CommonModule, RouterLink],
  template: `
    <section class="booking-card" aria-label="Booking preview">
      <div class="booking-meta">
        <span class="meta-label">Booking flight</span>
        <div class="class-switch" aria-label="Class options">
          <span class="active">Economy</span>
          <span>Business</span>
          <span>First Class</span>
        </div>
      </div>

      <div class="booking-layout">
        <article class="booking-field" *ngFor="let field of fields">
          <div class="icon">{{ field.icon }}</div>
          <div class="content">
            <span>{{ field.label }}</span>
            <strong>{{ field.value }}</strong>
            <small>{{ field.helper }}</small>
          </div>
        </article>

        <a class="book-link" routerLink="/login">Book Now</a>
      </div>
    </section>
  `,
  styleUrl: './booking-card.component.css'
})
export class BookingCardComponent {
  readonly fields: BookingField[] = [
    {
      icon: '⌖',
      label: 'Location',
      value: 'Casablanca, Morocco',
      helper: 'Where you want to fly'
    },
    {
      icon: '👥',
      label: 'Travelers',
      value: '02 Adults',
      helper: 'Private comfort setup'
    },
    {
      icon: '🗓',
      label: 'Check In',
      value: '18 Mar 2026',
      helper: 'Flexible departure'
    },
    {
      icon: '🗓',
      label: 'Check Out',
      value: '26 Mar 2026',
      helper: 'Return on demand'
    }
  ];
}
