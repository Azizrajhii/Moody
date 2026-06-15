import { HttpClient } from '@angular/common/http';
import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class GeneratedsongsService {
  private apiUrl = environment.apiUrl;
  private isBrowser: boolean;

  /** Filter state accumulated across the mood/category/activity/tempo steps */
  public songType: any = {
    mood: '',
    category: '',
    activity: '',
    tempo: '',
  };

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  collectingSongType(type: string, choice: string): void {
    if (type in this.songType) {
      this.songType[type] = choice;
    } else {
      console.error('Invalid song type:', type);
    }
  }

  /**
   * Generate a playlist based on the accumulated filters.
   * POST /api/generate
   */
  generate(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/generate`, data).pipe(
      map(res => res.songs || []),
      catchError(err => {
        console.error('Generate error', err);
        return throwError(() => err);
      })
    );
  }

  /**
   * Get trending songs (most liked).
   * GET /api/trending
   */
  trending(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/trending`).pipe(
      map(res => res.songs || []),
      catchError(err => {
        console.error('Trending error', err);
        return throwError(() => err);
      })
    );
  }

  /**
   * Get liked songs for the current user.
   * POST /api/likes
   */
  liked(): Observable<any> {
    if (!this.isBrowser) {
      return throwError(() => new Error('Not in browser'));
    }
    return this.http.post<any>(`${this.apiUrl}/likes`, {}).pipe(
      map(res => res.songs || []),
      catchError(err => {
        console.error('Liked songs error', err);
        return throwError(() => err);
      })
    );
  }

  /**
   * Get personalized recommendations for the given user.
   */
  recommendations(userId: number | null): Observable<any> {
    if (!this.isBrowser || !userId) {
      return throwError(() => new Error('User not available for recommendations'));
    }
    return this.http.get<any>(`${this.apiUrl}/recommendations/${userId}`).pipe(
      map(res => res.songs || []),
      catchError(err => {
        console.error('Recommendations error', err);
        return throwError(() => err);
      })
    );
  }
}
