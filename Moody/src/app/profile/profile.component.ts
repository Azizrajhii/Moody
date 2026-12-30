import { NgFor, NgIf } from '@angular/common';
import { RevealDirective } from '../reveal.directive';
import { Component, OnInit } from '@angular/core';
import { PROFILService } from '../services/profil.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [NgFor, NgIf, RevealDirective],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {
  followedArtists: any[] = [];
  profileData: any;
  songs: any[] = [];

  constructor(private ProfileS: PROFILService) {}

  ngOnInit(): void {
    this.ProfileS.profiledata().subscribe(result => {
      this.profileData = result?.data ?? {};
      this.songs = this.profileData?.songs ?? [];
    });

    this.fetchFollow();
  }

  coverError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'assets/img/default-cover.svg';
  }

  fetchFollow(): void {
    this.ProfileS.follow().subscribe({
      next: (res) => {
        this.followedArtists = res?.artists ?? [];
      },
      error: (error: any) => console.error('Error retrieving followed artists:', error)
    });
  }
}
