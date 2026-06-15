import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Subject } from 'rxjs';
import { Song } from '../model/song';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';


@Injectable({
  providedIn: 'root'
})
export class MusicPlayerServiceService {
  private song: BehaviorSubject<Song> = new BehaviorSubject(new Song())
  private volume: BehaviorSubject<number> = new BehaviorSubject(50)
  private isPaused: BehaviorSubject<boolean> = new BehaviorSubject(false)
  public next: Subject<void> = new Subject();
  public previous: Subject<void> = new Subject();

  private isBrowser: boolean;
  constructor(private http: HttpClient, @Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  private getCurrentUserId(): number | null {
    if (!this.isBrowser) return null;
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    try {
      const user = JSON.parse(userStr);
      return user?.id ?? null;
    } catch {
      return null;
    }
  }

  /**
   * Record a play event to the backend API. `completed` should be true when playback finished.
   */
  recordPlay(song: Song, completed: boolean = false, duration: number | null = null) {
    if (!this.isBrowser) return;

    const songDbId = (song as any).db_id ?? (song as any).id ?? null;
    if (!songDbId) return;

    const payload: any = {
      user_id: this.getCurrentUserId(),
      song_id: Number(songDbId),
      duration: duration ?? null,
      completed: !!completed,
      device: typeof navigator !== 'undefined' ? navigator.userAgent : null,
    };

    const url = `${environment.apiUrl}/events/play`;
    this.http.post(url, payload).subscribe({
      next: () => {},
      error: (err) => console.error('Failed to record play event', err)
    });
  }

  setSong(song: Song): void {
    this.song.next(song);
  }

  getSong(): BehaviorSubject<Song> {
    return this.song;
  }

  setVolume(volume: number): void {
    this.volume.next(volume)
  }

  getVolume(): BehaviorSubject<number> {
    return this.volume;
  }

  setIsPaused(value: boolean): void {
    this.isPaused.next(value)
  }

  getIsPaused(): BehaviorSubject<boolean> {
    return this.isPaused;
  }

  getUsername() {
    if (!this.isBrowser) {
      return undefined;
    }
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        return user.name;
      } catch (e) {
        return undefined;
      }
    }
    return undefined;
  }
}
