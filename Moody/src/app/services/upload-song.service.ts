import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UploadSongService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  /**
   * Get the artist nickname of the authenticated user.
   * POST /api/upload/nickname
   */
  getNickname(): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/upload/nickname`, {}).pipe(
      map(response => {
        if (response.result === 'success') {
          return response.nickname ?? response.artist?.name;
        }
        throw new Error('Failed to retrieve nickname');
      }),
      catchError(err => {
        console.error('Nickname error', err);
        return of(null);
      })
    );
  }

  /**
   * Upload a song file (audio + optional cover).
   * POST /api/upload/song
   */
  uploadSong(formData: FormData, forms: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/upload/song`, formData).pipe(
      switchMap(response => {
        if (response.result === 'success') {
          forms.title      = forms.title || forms.songname;
          forms.path       = response.path;
          forms.cover_path = response.cover_path;
          forms.url        = response.url;
          forms.cover      = response.cover;

          return this.http.post<any>(`${this.apiUrl}/upload/forms`, forms).pipe(
            tap(r => console.log('Song saved:', r))
          );
        }
        return throwError(() => new Error('Upload failed: ' + response.message));
      }),
      catchError(err => {
        console.error('Upload song error', err);
        return throwError(() => err);
      })
    );
  }

  /**
   * Update profile picture.
   * POST /api/upload/profile-picture
   */
  update_profile_pic(formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/upload/profile-picture`, formData).pipe(
      tap(response => console.log('Profile pic updated:', response)),
      catchError(err => {
        console.error('Profile pic error', err);
        return throwError(() => err);
      })
    );
  }
}