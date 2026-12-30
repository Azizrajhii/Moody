import { Component } from '@angular/core';
import { NgFor } from '@angular/common';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../reveal.directive';

@Component({
  selector: 'app-artist-place',
  standalone: true,
  imports: [RouterLink, NgFor, RevealDirective],
  templateUrl: './artist-place.component.html',
  styleUrl: './artist-place.component.css'
})
export class ArtistPlaceComponent {
  bars = Array.from({ length: 28 });

  features = [
    {
      icon: 'fa-solid fa-bullseye',
      title: 'Reach the right ears',
      text: 'Tag each track with a mood, genre, activity and tempo so it shows up in exactly the right playlists.'
    },
    {
      icon: 'fa-solid fa-users',
      title: 'Grow your fanbase',
      text: 'Listeners can follow you straight from the player and find every song you release.'
    },
    {
      icon: 'fa-solid fa-chart-line',
      title: 'Climb the charts',
      text: 'The most liked songs reach the trending section on the home page for the whole community.'
    }
  ];
}
