import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

interface MemoryCard {
  label: string;
  palette: string;
}

@Component({
  selector: 'app-memories-gallery',
  imports: [CommonModule],
  template: `
    <section class="memories-section">
      <div class="section-heading">
        <p class="eyebrow">Gallery</p>
        <h2>Make Memories With Us</h2>
      </div>

      <div class="gallery-grid">
        <article *ngFor="let memory of memories" [style.background]="memory.palette">
          <span>{{ memory.label }}</span>
        </article>
      </div>
    </section>
  `,
  styleUrl: './memories-gallery.component.css'
})
export class MemoriesGalleryComponent {
  readonly memories: MemoryCard[] = [
    { label: 'Ocean arrival', palette: 'linear-gradient(135deg, #7bb2ff, #d7e7ff)' },
    { label: 'City skyline', palette: 'linear-gradient(135deg, #19336f, #7caeff)' },
    { label: 'Golden escape', palette: 'linear-gradient(135deg, #f1cb82, #fff1d1)' },
    { label: 'Sunset wing view', palette: 'linear-gradient(135deg, #123a8e, #95c0ff)' }
  ];
}
