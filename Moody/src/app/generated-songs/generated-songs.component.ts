import { Component, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { TrendingListComponent } from '../trending-list/trending-list.component';
import { RouterLink } from '@angular/router';
import { MusicPlayerServiceService } from '../services/music-player-service.service';
import { NgFor, NgIf } from '@angular/common';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { Song } from '../model/song';
import { AuthentificationService } from '../services/authentification.service';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';
import { PROFILService } from '../services/profil.service';
import { GeneratedsongsService } from '../services/generatedsongs.service';

@Component({
  selector: 'app-generated-songs',
  standalone: true,
  imports: [TrendingListComponent, RouterLink, NgFor, NgIf],
  templateUrl: './generated-songs.component.html',
  styleUrl: './generated-songs.component.css',
  providers: [PROFILService]
})
export class GeneratedSongsComponent implements OnInit, OnDestroy {

  //songs list 
  TestList:any[]=[];
  songList1: any[] = [];
  //explore button
  explore = "Explore more";
  showDiv = false;

  //select and create song
  currentSongIndex: number = -1;

  //initialisation of music volume
  volume: number = 50;
  $destroy: Subject<void> = new Subject();
  currentSong: Song = new Song();
  isPuased: boolean = false;

  /** The picks made in the mood → tempo steps, shown as chips above the playlist */
  get filters(): string[] {
    return Object.values(this.GS.songType).filter(value => !!value) as string[];
  }

  constructor(private musicPlayerService: MusicPlayerServiceService, private router: Router,
    private authService: AuthentificationService,
    private renderer: Renderer2,private GS:GeneratedsongsService) {
    this.songList1.forEach((song, index) => song.id = index.toString())
  }

  
  ngOnDestroy(): void {
  }

  ngOnInit(): void {
    this.fetchSongs(this.GS.songType);
    this.musicPlayerService.getSong()
      .pipe(
        takeUntil(this.$destroy)
      )
      .subscribe((song) => {
        this.currentSong = song;
        this.MouseHover(song);
      })

    this.musicPlayerService.getIsPaused().subscribe(value => this.isPuased = value)
    this.musicPlayerService.previous.subscribe(() => {
      let currentSongIndex = this.songList1.findIndex((song) => song.id == this.currentSong.id);
      currentSongIndex--
      if (currentSongIndex < 0) currentSongIndex = this.songList1.length - 1;
      this.playSong(this.songList1[currentSongIndex])
    })

    this.musicPlayerService.next.subscribe(() => {
      let currentSongIndex = this.songList1.findIndex((song) => song.id == this.currentSong.id);
      currentSongIndex++
      if (currentSongIndex > this.songList1.length - 1) currentSongIndex = 0;
      this.playSong(this.songList1[currentSongIndex])
    })
  }

  fetchSongs(data: any): void {
    var id=0;
    this.GS.generate(data).subscribe({
      next: (data: Song[]) => {
        this.TestList = data.map(song => {
          const updatedSong = {
            ...song,
            db_id: song.id,
            artist_id: song.artist_id,
            path: song.url,
            artist: song.nickname,
            title: song.name,
            img: song.cover || 'assets/img/default-cover.svg',
            id:id++
          };
          return updatedSong;
        });
        
        this.songList1 = JSON.parse(JSON.stringify(this.TestList));
      },
      error: (error: any) => console.error('Error retrieving the songs:', error)
    });
  }

  

  //play the paused song if there is no song paused play the firt song of the list


  //if there is a played song keep the play button for all  the other songs
  MouseHover(song: any) {
    if (typeof document === 'undefined') return;
    if (song.id == this.currentSong.id) {
      const iconElement = document.getElementById(song.id)?.children[0];
      if (iconElement) {
        iconElement.className = this.isPuased ? "fa-solid fa-play" : "fa-solid fa-pause";
      }
    }
  }

  //if there is a played song keep the pause button for all  the other songs
  MouseLeave(index: number) {
    if (typeof document === 'undefined') return;
    const iconElement = document.getElementById(String(this.songList1[index]?.id))?.children[0];
    if (iconElement) {
      iconElement.className = "fa-solid fa-play";
    }
  }


  playSong(song: any): void {
    const currentSong = new Song();
    currentSong.id = song.id;
    currentSong.title = song.title;
    currentSong.path = song.path;
    currentSong.artist = song.artist;
    currentSong.img = song.img;
    (currentSong as any).db_id = song.db_id;
    (currentSong as any).artist_id = song.artist_id;
    this.musicPlayerService.setSong(currentSong);
  }


  //guard
  navigateWithAuthGuard(song: any): void {
    this.authService.isLoggedIn().subscribe((isLoggedIn: boolean) => {
      if (isLoggedIn) {
        this.playSong(song);
      } 
      else {
        Swal.fire({
          title: 'Please Log In to Continue',
          text: "Confirm if you'd like to listen to songs",
          icon: 'info',
          showCancelButton: true,
          confirmButtonText: 'Log In',
          cancelButtonText: 'No, cancel !',
          reverseButtons: true,
          customClass: 'btn-yellow btn-blue white-text' 
        }).then((result) => {
          if (result.isConfirmed) {
            this.router.navigate(['/login']).then(() => {
            });
          } else {
            Swal.fire('Cancelled', 'You have cancelled the action', 'error');
          }
        });


        //custom
        const popup = document.querySelector('.swal2-popup');
        if (popup) {
          this.renderer.setStyle(popup, 'background-color', '#1a1626');
        }

        const confirmButton = document.querySelector('.swal2-confirm');
        if (confirmButton) {
          confirmButton.setAttribute('style', 'color: white !important; background: linear-gradient(120deg, #ff8a3d, #ff3d7f, #8b5cf6) !important; outline: none !important; text-decoration: none !important; border-radius: 50px !important;');
        }


        const cancelButton = document.querySelector('.swal2-cancel');
        if (cancelButton) {
          cancelButton.setAttribute('style', 'color: white !important; background-color: rgba(255,255,255,0.1) !important; border: none !important; border-radius: 50px !important; text-decoration: none !important');
        }

        const text = document.querySelector('.swal2-popup .swal2-content');
        if (text) {
          text.setAttribute('style', 'color: #f7f4ff !important;');
        }

      }
    });
  }
}