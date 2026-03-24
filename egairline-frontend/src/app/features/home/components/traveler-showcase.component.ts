import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

interface TravelerProfile {
  name: string;
  city: string;
  palette: string;
}

@Component({
  selector: 'app-traveler-showcase',
  imports: [CommonModule],
  template: `
    <section class="travelers-section">
      <div class="section-heading">
        <p class="eyebrow">Travel community</p>
        <h2>Best Travelers of This Month</h2>
      </div>

      <div class="traveler-grid">
        <article *ngFor="let traveler of travelers">
          <div class="avatar" [style.background]="traveler.palette">
            <span>{{ traveler.city }}</span>
          </div>
          <strong>{{ traveler.name }}</strong>
        </article>
      </div>
    </section>
  `,
  styleUrl: './traveler-showcase.component.css'
})
export class TravelerShowcaseComponent {
  readonly travelers: TravelerProfile[] = [
    { name: 'Olivia Stone', city: 'Rome', palette: 'linear-gradient(135deg, #6aa1ff, #dce8ff)' },
    { name: 'Noah Ali', city: 'Dubai', palette: 'linear-gradient(135deg, #123b98, #84b4ff)' },
    { name: 'Sara Chen', city: 'Tokyo', palette: 'linear-gradient(135deg, #f7c875, #fff3d8)' },
    { name: 'Mia Laurent', city: 'Paris', palette: 'linear-gradient(135deg, #293e7b, #95b8ff)' }
  ];
}
