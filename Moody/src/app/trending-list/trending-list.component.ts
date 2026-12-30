import { DecimalPipe, NgClass, NgFor, NgIf, isPlatformBrowser } from '@angular/common';
import { Component, Inject, OnDestroy, OnInit, PLATFORM_ID, Renderer2 } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Event as RouterEvent, NavigationEnd, Router, RouterLink } from '@angular/router';
import { MusicPlayerServiceService } from '../services/music-player-service.service';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { Song } from '../model/song';
import Swal from 'sweetalert2';
import { AuthentificationService } from '../services/authentification.service';
import { ArtistCheckService } from '../services/artist-check.service';
import { filter } from 'rxjs/operators'; // Import filter operator
import { GeneratedsongsService } from '../services/generatedsongs.service';


@Component({
  selector: 'app-trending-list',
  standalone: true,
  imports: [NgFor, NgClass, NgIf, DecimalPipe, RouterLink, FormsModule, ReactiveFormsModule],
  templateUrl: './trending-list.component.html',
  styleUrl: './trending-list.component.css',

})
export class TrendingListComponent implements OnInit, OnDestroy {

  //songs list 
  TestList:any[]=[];
  songList1: any[] = [];

  //explore button
  explore = "Explore more";
  showDiv = false;

  //select and create song
  AllSongs: HTMLCollectionOf<Element> | null = null;
  song: HTMLAudioElement | null = null;
  currentSongIndex: number = -1;

  //initialisation of music volume
  volume: number = 50;
  $destroy: Subject<void> = new Subject();
  currentSong: Song = new Song();
  isPuased: boolean = false;
  shouldShowModal: boolean | undefined;



  private isBrowser: boolean;

  constructor(private musicPlayerService: MusicPlayerServiceService, 
              private authService: AuthentificationService, 
              private renderer: Renderer2, 
              private router: Router, 
              private artiste: ArtistCheckService,
              private GS:GeneratedsongsService,
              @Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    this.songList1.forEach((song, index) => song.id = index.toString());
    this.router.events.pipe(
      filter((event: RouterEvent): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      if (event.url === '/upload-form' && this.isBrowser) {
        window.location.reload();
      }
    });
  }
  ngOnDestroy(): void {
  }
  ArtisteN: FormGroup = new FormGroup({});
  ngOnInit(): void {
    this.fetchSongs();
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
    this.ArtisteN = new FormGroup({
      nicknameC: new FormControl(null, [Validators.required, Validators.pattern('[a-zA-Z0-9@. ]*')])
    });
  }


  fetchSongs(): void {
    var id=0;
    this.GS.trending().subscribe({
      next: (data: Song[]) => {
        console.log('Raw API response:', data); // DEBUG
        this.TestList = data.map(song => {
          // Create a new object with updated properties
          const updatedSong = {
            ...song,
            db_id: song.id,
            artist_id: song.artist_id,
            path: song.url,  // API returns 'url', we map to 'path'
            artist: song.nickname,
            title: song.name,
            img: song.cover || 'assets/img/default-cover.svg',
            id:id++
          };
          console.log('Transformed song:', updatedSong); // DEBUG
          return updatedSong;
        });
        this.songList1 = JSON.parse(JSON.stringify(this.TestList));
        console.log('Final songList1:', this.songList1); // DEBUG
      },
      error: (error: any) => console.error('Error retrieving the songs:', error)
    });
    
  }

  


  //when i click on show more it change to show less wel aakes shih
  showHideExploreMore() {
    this.showDiv = !this.showDiv;
    this.explore = this.explore == "Explore more" ? "Explore less" : "Explore more"
  }

  //play the paused song if there is no song paused play the firt song of the list


  //if there is a played song keep the play button for all  the other songs
  MouseHover(song: any) {
    if (!this.isBrowser) return;
    if (song.id == this.currentSong.id) {
      const icon = document.getElementById(String(song.id))?.querySelector('i');
      if (icon) {
        icon.className = this.isPuased ? 'fa-solid fa-play' : 'fa-solid fa-pause';
      }
    }
  }

  //if there is a played song keep the pause button for all  the other songs
  MouseLeave(index: number) {
    if (!this.isBrowser) return;
    const playBtn = document.getElementById(String(this.songList1[index]?.id));
    const icon = playBtn?.querySelector('i');
    if (icon) {
      icon.className = 'fa-solid fa-play';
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
        const popup = this.isBrowser ? document.querySelector('.swal2-popup') : null;
        if (popup) {
          this.renderer.setStyle(popup, 'background-color', '#1a1626');
        }

        const confirmButton = this.isBrowser ? document.querySelector('.swal2-confirm') : null;
        if (confirmButton) {
          confirmButton.setAttribute('style', 'color: white !important; background: linear-gradient(120deg, #ff8a3d, #ff3d7f, #8b5cf6) !important; border: none !important; text-decoration: none !important; border-radius: 50px !important;');
        }


        const cancelButton = this.isBrowser ? document.querySelector('.swal2-cancel') : null;
        if (cancelButton) {
          cancelButton.setAttribute('style', 'color: white !important; background: linear-gradient(120deg, #ff8a3d, #ff3d7f, #8b5cf6) !important; border: none !important; text-decoration: none !important; border-radius: 50px !important;');
        }

        const text = this.isBrowser ? document.querySelector('.swal2-popup .swal2-content') : null;
        if (text) {
          text.setAttribute('style', 'color: #f7f4ff !important;');
        }

      }
    });
  }
  NickName() {
    if (this.ArtisteN.valid) {
      var Nickname =this.ArtisteN.value.nicknameC;
      this.artiste.add(Nickname).subscribe(result => {
        if(result){
          this.router.navigate(['/upload-form']);
        }
      });
    }
  }
  TestArtiste() {
    this.artiste.check().subscribe(result => {
      if (result) {
        console.log(result)
        this.shouldShowModal = false;
        this.router.navigate(['/upload-form']);
      } else {
        this.shouldShowModal = true;
        this.NickName();
      }
    });
  }

}



