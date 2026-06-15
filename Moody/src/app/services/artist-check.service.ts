import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ArtistCheckService {
  private apiUrl = environment.apiUrl;
  private isBrowser: boolean;

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  /**
   * Check if authenticated user is an artist.
   * GET /api/artist/check
   */
  check(): Observable<boolean> {
    if (!this.isBrowser) return of(false);

    return this.http.get<any>(`${this.apiUrl}/artist/check`).pipe(
      map(response => response.is_artist === true),
      catchError(() => of(false))
    );
  }

  /**
   * Delete a song by ID.
   * DELETE /api/songs/{id}
   */
  delete(id_song: any): Observable<boolean> {
    return this.http.delete<any>(`${this.apiUrl}/songs/${id_song}`).pipe(
      map(response => response?.result === 'success' || true),
      catchError(err => {
        console.error('Delete song error', err);
        return of(false);
      })
    );
  }

  /**
   * Register as an artist with a nickname.
   * POST /api/artist/add
   */
  add(nickname: string): Observable<boolean> {
    if (!this.isBrowser) return of(false);

    return this.http.post<any>(`${this.apiUrl}/artist/add`, { nickname }).pipe(
      map(response => response.result === 'success'),
      catchError(err => {
        console.error('Add artist error', err);
        return of(false);
      })
    );
  }
}
