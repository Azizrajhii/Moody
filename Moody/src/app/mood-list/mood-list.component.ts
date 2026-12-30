import { Component, OnInit } from '@angular/core';
import { HeaderBannerComponent } from "../header-banner/header-banner.component";
import { TrendingListComponent } from '../trending-list/trending-list.component';
import { Router, RouterLink } from '@angular/router';
import { GeneratedsongsService } from '../services/generatedsongs.service';
import { NgFor, NgIf } from '@angular/common';
import { PickerComponent, PickerItem } from '../picker/picker.component';
import { RevealDirective } from '../reveal.directive';
import { AuthentificationService } from '../services/authentification.service';

@Component({
    selector: 'app-mood-list',
    standalone: true,
    templateUrl: './mood-list.component.html',
    styleUrl: './mood-list.component.css',
    imports: [HeaderBannerComponent, TrendingListComponent, PickerComponent, RevealDirective, RouterLink, NgFor, NgIf]
})
export class MoodListComponent implements OnInit {
    moodListTypes: PickerItem[] = [
        {
            title:"SAD",
            path:"assets/CoversSrc/whenthepartysover.jpg",
            background_color:"#3b5bdb",
            icon:"fa-solid fa-cloud-rain"
        },
        {
            title:"HAPPY",
            path:"assets/CoversSrc/HappierThanEver.webp",
            background_color:"#f59f00",
            icon:"fa-solid fa-face-laugh-beam"
        },
        {
            title:"ANGRY",
            path:"assets/CoversSrc/KillThisLove.jpg",
            background_color:"#e03131",
            icon:"fa-solid fa-fire-flame-curved"
        },
        {
            title:"MOTIVATED",
            path:"assets/CoversSrc/Starboy.png",
            background_color:"#f76707",
            icon:"fa-solid fa-bolt"
        },
        {
            title:"NOSTALGIC",
            path:"assets/CoversSrc/PinkandWhite.jpg",
            background_color:"#c2255c",
            icon:"fa-solid fa-hourglass-half"
        },
        {
            title:"CALM",
            path:"assets/CoversSrc/OceanEyes.jpg",
            background_color:"#0ca678",
            icon:"fa-solid fa-water"
        },
        {
            title:"ROMANTIC",
            path:"assets/CoversSrc/CallOutMyName.jpg",
            background_color:"#e64980",
            icon:"fa-solid fa-heart"
        },
        {
            title:"RELAXED",
            path:"assets/ProfileImages/billieeilish.jpg",
            background_color:"#7048e8",
            icon:"fa-solid fa-mug-hot"
        },
        {
            title:"CONFIDENT",
            path:"assets/CoversSrc/HowYouLikeThat.png",
            background_color:"#9c36b5",
            icon:"fa-solid fa-crown"
        }
    ]

    recommendations: any[] = [];
    hasRecommendationError = false;
    userId: number | null = null;

    constructor(
      public MoodType: GeneratedsongsService,
      private authService: AuthentificationService,
      private router: Router
    ){}
    
    ngOnInit(): void {
      const user = this.authService.getUser();
      this.userId = user?.id ?? null;
      if (this.userId) {
        this.loadRecommendations();
      }
    }

    setType(choice:string){
        this.MoodType.collectingSongType("mood",choice);
    }

    loadRecommendations(): void {
      if (!this.userId) {
        return;
      }

      this.MoodType.recommendations(this.userId).subscribe({
        next: (songs: any[]) => {
          this.recommendations = songs.map((song: any) => ({
            ...song,
            id: song.id?.toString() ?? String(Math.random()),
            path: song.url ?? song.path,
            title: song.name ?? song.title,
            artist: song.artist?.nickname ?? song.artist ?? song.nickname,
            img: song.cover ?? song.img ?? 'assets/img/default-cover.svg'
          }));
          this.hasRecommendationError = false;
        },
        error: () => {
          this.recommendations = [];
          this.hasRecommendationError = true;
        }
      });
    }

    navigateWithAuthGuard(song: any): void {
      if (!this.userId) {
        this.router.navigate(['/login']);
        return;
      }
      // For now, a recommendation click routes to the main page so users can select the song from the player.
      // Existing playback is handled by the shared music bar and song card click behavior elsewhere.
      this.router.navigate(['/']);
    }
}
