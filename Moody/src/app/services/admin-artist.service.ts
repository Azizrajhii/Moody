import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AdminArtistService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  /**
   * List all artists (admin).
   * POST /api/admin/artists
   */
  list(): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/admin/artists`, {}).pipe(
      map(res => res.artists || []),
      catchError(err => {
        console.error('Admin artist list error', err);
        return throwError(() => err);
      })
    );
  }

  /**
   * Delete an artist by ID (admin).
   * POST /api/admin/artists/delete
   */
  delete(id: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/admin/artists/delete`, { id }).pipe(
      catchError(err => {
        console.error('Admin delete artist error', err);
        return throwError(() => err);
      })
    );
  }

  /**
   * List all songs (admin).
   * POST /api/admin/songs
   */
  listSongs(): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/admin/songs`, {}).pipe(
      map(res => res.songs || []),
      catchError(err => throwError(() => err))
    );
  }

  /**
   * Delete a song (admin).
   * POST /api/admin/songs/delete
   */
  deleteSong(id: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/admin/songs/delete`, { id }).pipe(
      catchError(err => throwError(() => err))
    );
  }

  /**
   * Update song name (admin).
   * POST /api/admin/songs/update-name
   */
  updateSongName(id: number, title: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/admin/songs/update-name`, { id, title }).pipe(
      catchError(err => throwError(() => err))
    );
  }

  /**
   * List all users (admin).
   * POST /api/admin/users
   */
  listUsers(): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/admin/users`, {}).pipe(
      map(res => res.users || []),
      catchError(err => throwError(() => err))
    );
  }
}
