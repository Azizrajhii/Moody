import { Component, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Song } from '../model/song';
import { MusicPlayerServiceService } from '../services/music-player-service.service';
import { Subject, takeUntil } from 'rxjs';
import { NgClass, NgFor, NgIf } from '@angular/common';
import { LikeFollowService } from '../services/like-follow.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-music-bar',
  standalone: true,
  imports: [NgFor, NgClass, NgIf, RouterLink],
  templateUrl: './music-bar.component.html',
  styleUrl: './music-bar.component.css'
})
export class MusicBarComponent implements OnInit, OnDestroy {
  currentSong: Song = new Song();
  $destroy: Subject<void> = new Subject();
  volume: number = 0.5;
  audio: HTMLAudioElement | null = null;
  isFollowing: boolean = false;
  private isBrowser: boolean;
  ar: any;
  showHeartIcon = true;
  hideHeartIcon = true;
  hasActiveSong = false;
  isPlaying = false;
  currentTime = 0;
  duration = 0;

  constructor(
    private musicPlayerService: MusicPlayerServiceService,
    private likeFollowService: LikeFollowService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit(): void {
    this.ar = this.currentSong.artist;
    if (this.isBrowser) {
      this.audio = new Audio();
      this.audio.addEventListener('timeupdate', () => this.currentTime = this.audio?.currentTime ?? 0);
      this.audio.addEventListener('loadedmetadata', () => this.duration = this.audio?.duration ?? 0);
      this.audio.addEventListener('play', () => this.isPlaying = true);
      this.audio.addEventListener('pause', () => this.isPlaying = false);
      this.musicPlayerService.getSong()
        .pipe(
          takeUntil(this.$destroy)
        )
        .subscribe((song) => {
          console.log('Song received:', song); // DEBUG
          console.log('Song path:', song.path); // DEBUG
          if (song.path == "") {
            console.log('No path, hiding player'); // DEBUG
            this.hasActiveSong = false;
            return;
          }
          this.hasActiveSong = true;
          if (!this.audio) this.audio = new Audio(this.currentSong.path);
          // Same track again = toggle play/pause (ids restart at 0 for every playlist, so compare the file too)
          if (this.currentSong.id == song.id && this.currentSong.path == song.path && this.audio.src) {
            if (this.audio.paused) this.audio.play();
            else this.audio.pause();
            this.musicPlayerService.setIsPaused(this.audio.paused)
            return;
          }
          this.currentSong = song;
          console.log('Setting audio src to:', this.currentSong.path); // DEBUG
          this.audio.src = this.currentSong.path;
          // attach event listeners for play tracking
          this.audio.onplay = () => {
            this.musicPlayerService.recordPlay(this.currentSong, false, 0);
          };
          this.audio.onended = () => {
            const dur = this.audio ? Math.floor(this.audio.duration || 0) : 0;
            this.musicPlayerService.recordPlay(this.currentSong, true, dur);
          };
          this.audio.play();
          this.musicPlayerService.setIsPaused(this.audio.paused);
          this.checkFollowStatus();
          this.checkLikeStatus();
        })

      this.musicPlayerService.getIsPaused()
        .pipe(
          takeUntil(this.$destroy)
        )
        .subscribe(() => {
          this.changeIcon()
        })
    }
  }

  checkFollowStatus(): void {
    const artistId = (this.currentSong as any).artist_id;
    if (!artistId) {
      this.isFollowing = false;
      return;
    }
    this.likeFollowService.followStatus(artistId).subscribe({
      next: (response) => {
        console.log('Follow status:', response.following);
        this.isFollowing = response.following;
      },
      error: (error) => {
        console.error('Failed to check follow status', error);
        this.isFollowing = false;
      }
    });
  }

  FollowC(): void {
    const artistId = (this.currentSong as any).artist_id;
    if (!artistId) return;
    this.likeFollowService.toggleFollow(artistId).subscribe({
      next: (response) => {
        console.log('Toggle follow response:', response);
        this.isFollowing = response.following;
      },
      error: (error) => {
        console.error('Error during toggle follow', error);
      }
    });
  }

  downloadSong() {
    if (!this.isBrowser) {
      return;
    }
    var songUrl = this.currentSong.path;
    var fileName = this.currentSong.title;
    var anchor = document.createElement('a');
    anchor.href = songUrl;
    anchor.download = fileName;
    anchor.click();
  }

  ngOnDestroy(): void {
    this.$destroy.next();
    this.$destroy.complete();
  }
  checkLikeStatus(): void {
    const songId = Number((this.currentSong as any).db_id);
    if (!songId) {
      this.hideHeartIcon = true;
      return;
    }
    this.hideHeartIcon = false;
    this.likeFollowService.likeStatus(songId).subscribe({
      next: (response) => {
        this.showHeartIcon = !response.liked;
      },
      error: () => {
        this.showHeartIcon = true;
      }
    });
  }

  likedSong() {
    const songId = Number((this.currentSong as any).db_id);
    if (!songId) return;
    this.likeFollowService.toggleLike(songId).subscribe({
      next: (response: any) => {
        console.log('Toggle like response:', response);
        this.showHeartIcon = !response.liked;
      },
      error: (error) => {
        console.error('Error during toggle like operation:', error);
      }
    });
  }



  barPlayPause() {
    if (!this.isBrowser || !this.audio) {
      return;
    }
    if (this.audio.paused) this.audio.play();
    else this.audio.pause()
    this.musicPlayerService.setIsPaused(this.audio.paused)
  }

  //skip or return 
  updateSong(action: any) {
    if ("prev" == action) this.musicPlayerService.previous.next()
    else this.musicPlayerService.next.next();
  }

  //mute music and change the sound icon
  muteMusic() {
    if (!this.isBrowser || !this.audio) {
      return;
    }
    var muteIcon = document.getElementById('soundIcon');
    if (muteIcon) {
      if (muteIcon.className == "fa-solid fa-volume-high") {
        muteIcon.className = "fa-solid fa-volume-xmark";
        this.audio.muted = true;
      } else {
        muteIcon.className = "fa-solid fa-volume-high";
        this.audio.muted = false;
      }
    }
  }

  //change music volume with range bar 
  changeVolume(event: any) {
    if (!this.isBrowser || !this.audio) {
      return;
    }
    this.audio.volume = event.target.value;
  }

  get progress(): number {
    return this.duration ? (this.currentTime / this.duration) * 100 : 0;
  }

  //jump to a position with the progress bar
  seek(event: any) {
    if (!this.isBrowser || !this.audio || !this.duration) {
      return;
    }
    this.audio.currentTime = (event.target.value / 100) * this.duration;
  }

  formatTime(seconds: number): string {
    if (!seconds || !isFinite(seconds)) return '0:00';
    const minutes = Math.floor(seconds / 60);
    const rest = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${minutes}:${rest}`;
  }

  //play the song when click on any song 
  playSong(index: number) {

  }

  //chnage icon (play/pause) of the music player bar
  changeIcon() {
    if (!this.isBrowser || !this.audio) {
      return;
    }
    var iconElement = document.getElementById('play-pause-icon');
    if (iconElement)
      iconElement.className = this.audio.paused ? "ph-bold ph-play" : "ph-bold ph-pause"

  }



}
