import { Component, OnInit } from '@angular/core';
import { HeaderBannerComponent } from "../header-banner/header-banner.component";
import { TrendingListComponent } from '../trending-list/trending-list.component';
import { Router, RouterLink } from '@angular/router';
import { GeneratedsongsService } from '../services/generatedsongs.service';
import { NgFor, NgStyle, NgIf } from '@angular/common';
import { AuthentificationService } from '../services/authentification.service';

@Component({
    selector: 'app-mood-list',
    standalone: true,
    templateUrl: './mood-list.component.html',
    styleUrl: './mood-list.component.css',
    imports: [HeaderBannerComponent,TrendingListComponent,RouterLink,NgFor,NgStyle,NgIf]
})
export class MoodListComponent implements OnInit {
    moodListTypes=[
        {
            title:"SAD",
            path:"../../assets/img/image1.JPG",
            background_color:"#006450"
        },
        {
            title:"HAPPY",
            path:"../../assets/img/image2.jpg",
            background_color:"#1E3264"
        },
        {
            title:"ANGRY",
            path:"../../assets/img/image3.JPG",
            background_color:"#8400E7"
        },
        {
            title:"MOTIVATED",
            path:"../../assets/img/image4.JPG",
            background_color:"#D84000"
        },
        {
            title:"NOSTALGIC",
            path:"../../assets/img/image5.JPG",
            background_color:"#E1118C"
        },
        {
            title:"CALM",
            path:"../../assets/img/image6.JPG",
            background_color:"#0D73EC"
        },
        {
            title:"ROMANTIC",
            path:"../../assets/img/image6.JPG",
            background_color:"#2D46B9"
        },
        {
            title:"RELAXED",
            path:"../../assets/img/image8.JPG",
            background_color:"#503750"
        },
        {
            title:"CONFIDENT",
            path:"../../assets/img/image9.JPG",
            background_color:"#E8115B"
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
        console.log(this.MoodType.songType[0])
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
