import { Component, Input } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-header-banner',
  standalone: true,
  imports: [RouterLink, NgFor, NgIf],
  templateUrl: './header-banner.component.html',
  styleUrl: './header-banner.component.css'
})
export class HeaderBannerComponent {
  /** Shorter banner for the inner steps of the playlist builder */
  @Input() compact = false;

  moods = ['Happy', 'Calm', 'Romantic', 'Motivated', 'Nostalgic', 'Confident', 'Relaxed', 'Sad', 'Angry'];
}
