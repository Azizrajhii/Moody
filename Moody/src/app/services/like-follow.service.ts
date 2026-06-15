import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LikeFollowService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // ─── Like ──────────────────────────────────────────────────────────────────

  /**
   * Toggle like on a song.
   * POST /api/like  { song_id }
   */
  toggleLike(songId: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/like`, { song_id: songId }).pipe(
      catchError(err => throwError(() => err))
    );
  }

  /**
   * Check like status for a song.
   * POST /api/like/status  { song_id }
   */
  likeStatus(songId: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/like/status`, { song_id: songId }).pipe(
      catchError(err => throwError(() => err))
    );
  }

  /**
   * Get all liked songs.
   * POST /api/likes
   */
  likedSongs(): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/likes`, {}).pipe(
      catchError(err => throwError(() => err))
    );
  }

  // ─── Follow ────────────────────────────────────────────────────────────────

  /**
   * Toggle follow on an artist.
   * POST /api/follow  { artist_id }
   */
  toggleFollow(artistId: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/follow`, { artist_id: artistId }).pipe(
      catchError(err => throwError(() => err))
    );
  }

  /**
   * Check follow status for an artist.
   * POST /api/follow/status  { artist_id }
   */
  followStatus(artistId: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/follow/status`, { artist_id: artistId }).pipe(
      catchError(err => throwError(() => err))
    );
  }

  /**
   * Get follower count for an artist.
   * POST /api/follow/followers  { artist_id }
   */
  getFollowers(artistId: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/follow/followers`, { artist_id: artistId }).pipe(
      catchError(err => throwError(() => err))
    );
  }

  // ─── Reviews ───────────────────────────────────────────────────────────────

  /**
   * Get reviews for a song.
   * GET /api/reviews?song_id=X
   */
  getReviews(songId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/reviews?song_id=${songId}`).pipe(
      catchError(err => throwError(() => err))
    );
  }

  addReview(songId: number, rating: number, comment?: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/reviews`, {
      song_id: songId,
      rating,
      comment,
    }).pipe(catchError(err => throwError(() => err)));
  }

  getGeneralReviews(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/reviews`).pipe(
      catchError(err => throwError(() => err))
    );
  }

  addGeneralReview(rating: number, comment: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/reviews`, {
      rating,
      comment,
    }).pipe(
      catchError(err => throwError(() => err))
    );
  }

  sendContact(data: { name: string; email: string; subject?: string; message: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/contact`, data).pipe(
      catchError(err => throwError(() => err))
    );
  }
}
